# frozen_string_literal: true

# Renderização local/offline. Nunca limpa nem sobrescreve o _site do mantenedor.
ENV["BUNDLE_FROZEN"] = "true"
ENV["BUNDLE_DISABLE_VERSION_CHECK"] = "true"
ENV["JEKYLL_ENV"] = "production"
require "bundler/setup"
require "jekyll"
require "nokogiri"
require "json"
require "optparse"
require "set"
require "pathname"
require "digest"

ROOT = File.expand_path("..", __dir__)
GOOGLE_VERIFICATION_URL = "/google98fb6ea68a51164e.html"
GOOGLE_VERIFICATION_SHA256 = "2d9789cf16df60763f35943b7c61bb710be76c96836e5d8092d3930128f79ce9"
OPTIONS = { baseurl: "", url: "https://portal.example.test", baseline: false }
OptionParser.new do |p|
  p.on("--baseline", "Registra falhas sem convertê-las em aprovação") { OPTIONS[:baseline] = true }
  p.on("--baseurl PATH") { |v| OPTIONS[:baseurl] = v }
  p.on("--url URL", "Origem de teste; não configura a publicação") { |v| OPTIONS[:url] = v }
  p.on("--write PATH", "Grava apenas em um diretório NOVO dentro de .tmp") { |v| OPTIONS[:write] = v }
  p.on("--report PATH", "Relatório JSON em .tmp") { |v| OPTIONS[:report] = v }
end.parse!

def artifact_path(relative, must_be_new: false)
  path = File.expand_path(relative, ROOT)
  prefix = File.join(ROOT, ".tmp") + File::SEPARATOR
  raise "Artefato deve ficar dentro de .tmp" unless path.start_with?(prefix)
  raise "Destino já existe; use um diretório novo" if must_be_new && File.exist?(path)
  path
end

# A validação não depende de API GitHub, DNS, links externos ou credenciais.
require "socket"
network_guard = Module.new do
  def new(*) = raise("Rede não permitida na validação estática")
  def open(*) = raise("Rede não permitida na validação estática")
  def tcp(*) = raise("Rede não permitida na validação estática")
end
[TCPSocket, UDPSocket, Socket].each { |klass| klass.singleton_class.prepend(network_guard) }

Dir.chdir(ROOT)
Jekyll::PluginManager.require_from_bundler
configuration = Jekyll.configuration(
  "source" => ROOT, "incremental" => false,
  "url" => OPTIONS[:url], "baseurl" => OPTIONS[:baseurl],
  "repository" => "Portal-Pangolim/portal-pangolim.github.io"
)
configuration["exclude"] |= %w[tools test .tmp node_modules package.json package-lock.json]
destination = artifact_path(OPTIONS[:write], must_be_new: true) if OPTIONS[:write]
configuration["destination"] = destination if destination
site = Jekyll::Site.new(configuration)
site.read
site.generate
site.render

all_html_pages = site.pages.select { |p| p.output_ext == ".html" }
# A única exceção editorial é o token de propriedade do Google conhecido e validado abaixo.
pages = all_html_pages.reject { |p| p.url == GOOGLE_VERIFICATION_URL }
documents = all_html_pages.to_h { |p| [p.url, Nokogiri::HTML(p.output)] }
normalize = ->(path) { Addressable::URI.unencode(path).sub(%r{/index\.html\z}, "/") }
base = OPTIONS[:baseurl]
paths = (site.pages.map(&:url) + site.static_files.map(&:relative_path)).map { |path| normalize.call(path) }.to_set
seo_enabled = File.file?(File.join(ROOT, "sitemap.xml"))
site_origin = OPTIONS[:url].sub(%r{/\z}, "")
public_url = ->(path) { "#{site_origin}#{base}#{path.start_with?("/") ? path : "/#{path}"}" }
errors = []
verification_source = File.join(ROOT, GOOGLE_VERIFICATION_URL.delete_prefix("/"))
verification_static_file = site.static_files.find do |file|
  [GOOGLE_VERIFICATION_URL, GOOGLE_VERIFICATION_URL.delete_prefix("/")].include?(file.relative_path.tr("\\", "/"))
end
if File.file?(verification_source)
  unless Digest::SHA256.file(verification_source).hexdigest == GOOGLE_VERIFICATION_SHA256
    errors << { check: "google_verification_content", source: verification_source }
  end
  unless verification_static_file
    errors << { check: "google_verification_missing_from_build", source: verification_source }
  end
elsif verification_static_file
  errors << { check: "google_verification_source_missing", source: verification_static_file.path }
end
missing = []
fragments = []
seo_outputs = {}
checked = 0
seen_titles = {}
seen_descriptions = {}
heading_pages = []
mermaid_pages = 0
metadata_missing = 0

pages.each do |page|
  document = documents.fetch(page.url)
  source = page.path
  main = document.at_css("main")
  next if page.data["layout"].nil? && !main # sitemap et al. não são artigos

  %w[title description].each do |key|
    value = page.data[key].to_s.strip
    if value.empty?
      metadata_missing += 1
      errors << { check: "front_matter", source: source, field: key }
    else
      seen = key == "title" ? seen_titles : seen_descriptions
      localized_value = [page.data["lang"] || site.config["lang"], value]
      errors << { check: "duplicate_#{key}", source: source, other: seen[localized_value] } if seen.key?(localized_value)
      seen[localized_value] = source
    end
  end
  errors << { check: "layout", source: source } unless page.data["layout"] == "default"
  if seo_enabled
    language = page.data["lang"] || site.config["lang"]
    expected_url = public_url.call(page.url)
    expected_title = page.url == "/" ? site.config["title"] : "#{page.data["title"]} · #{site.config["title"]}"
    html_language = document.at_css("html")&.[]("lang")
    errors << { check: "html_lang", source: source, expected: language, actual: html_language } unless html_language == language

    canonical_nodes = document.css('link[rel="canonical"]')
    canonical_url = canonical_nodes.first&.[]("href")
    errors << { check: "canonical", source: source, expected: expected_url, actual: canonical_url } unless canonical_nodes.size == 1 && canonical_url == expected_url

    title = document.at_css("title")&.text&.strip
    description = document.at_css('meta[name="description"]')&.[]("content")&.strip
    errors << { check: "seo_title", source: source, expected: expected_title, actual: title } unless title == expected_title
    errors << { check: "seo_description", source: source } if description.nil? || description.empty? || description.length > 203

    og = document.css("meta[property^='og:']").to_h { |node| [node["property"], node["content"]] }
    twitter = document.css("meta[name^='twitter:']").to_h { |node| [node["name"], node["content"]] }
    expected_og_type = page.url.end_with?(".html") && File.basename(page.url) != "index.html" ? "article" : "website"
    expected_locale = site.data.dig("languages", language, "og_locale")
    required_og = {
      "og:title" => expected_title, "og:description" => description, "og:type" => expected_og_type,
      "og:site_name" => site.config["title"], "og:locale" => expected_locale, "og:url" => expected_url
    }
    required_og.each do |key, expected|
      errors << { check: "open_graph", source: source, field: key, expected: expected, actual: og[key] } if expected.nil? || og[key] != expected
    end
    social_image = og["og:image"]
    unless social_image&.start_with?("https://") && social_image == twitter["twitter:image"] && og["og:image:alt"].to_s.strip != "" && twitter["twitter:title"] == expected_title && twitter["twitter:description"] == description && twitter["twitter:card"] == "summary"
      errors << { check: "social_metadata", source: source }
    end
    if social_image
      image_path = Addressable::URI.parse(social_image).path
      image_path = image_path.delete_prefix(base) unless base.empty?
      errors << { check: "social_image_missing", source: source, target: image_path } unless paths.include?(normalize.call(image_path))
    end

    alternate_nodes = document.css('link[rel="alternate"][hreflang]')
    alternates = alternate_nodes.map { |node| [node["hreflang"], node["href"]] }
    source_url = page.data["translation_of"] || page.url
    source_page = site.pages.find { |candidate| candidate.url == source_url }
    translation_pages = site.pages.select { |candidate| candidate.data["translation_of"] == source_url }
    expected_alternates = {}
    if source_page && !translation_pages.empty?
      expected_alternates[site.config["lang"]] = public_url.call(source_page.url)
      expected_alternates["x-default"] = public_url.call(source_page.url)
      translation_pages.each do |translation|
        translation_language = translation.data["lang"]
        expected_alternates[translation_language] = public_url.call(translation.url) if translation_language
      end
    elsif page.data["translation_of"]
      errors << { check: "hreflang_source", source: source, target: source_url }
    end
    actual_alternates = alternates.to_h
    unless alternates.size == actual_alternates.size && actual_alternates == expected_alternates
      errors << { check: "hreflang_set", source: source, expected: expected_alternates, actual: actual_alternates }
    end
    seo_outputs[page.url] = { language: language, canonical: expected_url, alternates: actual_alternates }

    scripts = document.css('script[type="application/ld+json"]')
    begin
      json_ld = scripts.size == 1 ? JSON.parse(scripts.first.text) : nil
      graph = json_ld && json_ld["@graph"]
      types = graph.to_a.flat_map { |node| Array(node["@type"]) }
      website = graph&.find { |node| Array(node["@type"]).include?("WebSite") }
      webpage = graph&.find { |node| Array(node["@type"]).include?("WebPage") }
      article = graph&.find { |node| Array(node["@type"]).include?("TechArticle") }
      expected_article = page.url.end_with?(".html") && File.basename(page.url) != "index.html"
      unless website && webpage && webpage["url"] == expected_url && webpage["inLanguage"] == language && webpage.dig("isPartOf", "@id") == website["@id"]
        errors << { check: "json_ld_webpage", source: source }
      end
      if expected_article
        expected_headline = page.data["title"] || site.config["title"]
        unless article && article["headline"] == expected_headline && article["inLanguage"] == language && article.dig("mainEntityOfPage", "@id") == webpage&.dig("@id")
          errors << { check: "json_ld_article", source: source }
        end
      elsif article
        errors << { check: "json_ld_type", source: source, actual: types }
      end
    rescue JSON::ParserError, NoMethodError, TypeError
      errors << { check: "json_ld_syntax", source: source }
    end
  end
  count = main ? main.css("h1").size : 0
  heading_pages << { source: source, h1: count } if count != 1
  unless count == 1 || page.data["heading_examples"] == true
    errors << { check: "article_h1", source: source, count: count }
  end
  mermaid_pages += 1 unless document.css("code.language-mermaid").empty?
  duplicate_ids = document.css("[id]").group_by { |n| n["id"] }.select { |_, nodes| nodes.size > 1 }.keys
  errors << { check: "duplicate_ids", source: source, ids: duplicate_ids } unless duplicate_ids.empty?
  document.css("img").each do |image|
    errors << { check: "image_alt", source: source } if image["alt"].nil?
    errors << { check: "image_dimensions", source: source } unless image["width"] && image["height"]
  end
  document.css("a[href], img[src], link[href], script[src]").each do |node|
    raw = node["href"] || node["src"]
    next if raw.nil? || raw.empty? || raw.match?(/\A(?:mailto|tel|data):/i)
    if raw.match?(/\Ajavascript:/i)
      errors << { check: "active_url", source: source }
      next
    end
    begin
      target = Addressable::URI.parse(OPTIONS[:url] + base + page.url).join(raw).normalize
      next unless target.origin == OPTIONS[:url]
      checked += 1
      path = Addressable::URI.unencode(target.path)
      unless base.empty?
        unless path == base || path.start_with?(base + "/")
          missing << { source: source, target: path, check: "baseurl" }
          next
        end
        path = path.delete_prefix(base)
        path = "/" if path.empty?
      end
      unless paths.include?(normalize.call(path))
        missing << { source: source, target: path, global: !!node.ancestors("aside").first }
        next
      end
      next if target.fragment.nil? || target.fragment.empty?
      other = documents[path] || documents[path.sub(%r{/\z}, "/index.html")]
      next unless other
      id = Addressable::URI.unencode(target.fragment)
      unless other.css("[id], [name]").any? { |n| n["id"] == id || n["name"] == id }
        fragments << { source: source, target: path + "#" + id }
      end
    rescue Addressable::URI::InvalidURIError
      errors << { check: "invalid_uri", source: source }
    end
  end
end

errors += missing.map { |row| row.merge(check: row[:check] || "missing_target") }
errors += fragments.map { |row| row.merge(check: "missing_fragment") }
indexable_urls = 0
if seo_enabled
  seo_outputs.each do |source_path, metadata|
    metadata[:alternates].each do |language, target_url|
      next if language == "x-default"
      target_path = Addressable::URI.parse(target_url).path
      target_path = target_path.delete_prefix(base) unless base.empty?
      target_path = "/" if target_path.empty?
      target_path = normalize.call(target_path)
      target_page = pages.find { |candidate| normalize.call(candidate.url) == target_path }
      target_metadata = target_page && seo_outputs[target_page.url]
      unless target_metadata && target_metadata[:alternates][metadata[:language]] == metadata[:canonical]
        errors << { check: "hreflang_reciprocity", source: source_path, language: language, target: target_url }
      end
    end
  end

  sitemap_page = site.pages.find { |page| page.url == "/sitemap.xml" }
  sitemap_document = nil
  begin
    sitemap_document = sitemap_page && Nokogiri::XML(sitemap_page.output) { |config| config.strict }
  rescue Nokogiri::XML::SyntaxError
    errors << { check: "sitemap_xml_syntax" }
  end
  if sitemap_document
    sitemap_entries = sitemap_document.xpath("//*[local-name()='url']")
    sitemap_urls = sitemap_entries.map { |entry| entry.at_xpath("./*[local-name()='loc']")&.text }.compact
    expected_sitemap_urls = pages.select { |page| page.data["sitemap"] != false && page.url != "/404.html" }.map { |page| public_url.call(page.url) }.sort
    indexable_urls = sitemap_urls.size
    unless sitemap_document.root&.name == "urlset" && sitemap_urls.size == sitemap_urls.uniq.size && sitemap_urls.sort == expected_sitemap_urls
      errors << { check: "sitemap_coverage", expected_count: expected_sitemap_urls.size, actual_count: sitemap_urls.size }
    end
    sitemap_entries.each do |entry|
      location = entry.at_xpath("./*[local-name()='loc']")&.text
      target_path = Addressable::URI.parse(location.to_s).path
      target_path = target_path.delete_prefix(base) unless base.empty?
      target_path = "/" if target_path.empty?
      target_path = normalize.call(target_path)
      target_page = pages.find { |candidate| normalize.call(candidate.url) == target_path }
      target_document = target_page && documents[target_page.url]
      expected_links = target_document ? target_document.css('link[rel="alternate"][hreflang]').map { |node| [node["hreflang"], node["href"]] }.sort : []
      sitemap_links = entry.xpath("./*[local-name()='link' and @rel='alternate']").map { |node| [node["hreflang"], node["href"]] }.sort
      errors << { check: "sitemap_hreflang", url: location } unless sitemap_links == expected_links
    end
  else
    errors << { check: "sitemap_missing" }
  end

  robots_page = site.pages.find { |page| page.url == "/robots.txt" }
  robots_text = robots_page&.output.to_s
  unless robots_text.match?(/^User-agent:\s*\*/i) && robots_text.match?(/^Allow:\s*\//i) && robots_text.include?(public_url.call("/sitemap.xml")) && !robots_text.match?(/^Disallow:\s*\//i)
    errors << { check: "robots_txt" }
  end
end
report = {
  mode: OPTIONS[:baseline] ? "baseline_with_failures" : "validation",
  ruby: RUBY_VERSION, jekyll: Jekyll::VERSION,
  test_origin: OPTIONS[:url], baseurl: base,
  rendered_html: all_html_pages.size, editorial_html: pages.size,
  google_verification_files: verification_static_file ? 1 : 0, static_files: site.static_files.size,
  references_checked: checked, missing_targets: missing.size,
  unique_missing_targets: missing.map { |r| r[:target] }.uniq.size,
  missing_global: missing.count { |r| r[:global] }, missing_fragments: fragments.size,
  metadata_errors: metadata_missing, non_single_h1: heading_pages,
  indexable_urls: indexable_urls,
  mermaid_pages: mermaid_pages, errors: errors, passed: errors.empty?
}
if destination
  site.write # somente o diretório novo, sem cleanup de nenhum artefato anterior
  report[:site_dir] = Pathname.new(destination).relative_path_from(Pathname.new(ROOT)).to_s.tr("\\", "/")
end
if OPTIONS[:report]
  path = artifact_path(OPTIONS[:report], must_be_new: true)
  FileUtils.mkdir_p(File.dirname(path))
  File.write(path, JSON.pretty_generate(report) + "\n")
end
puts JSON.generate(report.reject { |k, _| k == :errors })
unless errors.empty?
  errors.group_by { |row| row[:check] }.each { |check, rows| warn "#{check}: #{rows.size}" }
  errors.first(12).each { |row| warn JSON.generate(row) }
end
exit(errors.empty? || OPTIONS[:baseline] ? 0 : 1)
