import test from 'node:test';
import assert from 'node:assert/strict';
import { objectives } from '../assets/js/lpic3-objectives.mjs';
import { questions } from '../assets/js/lpic3-questions.mjs';
import { grade, shuffled } from '../assets/js/lpic3.mjs';

test('all 20 objectives have a weight-scaled share of the 300-question authored bank', () => {
  assert.equal(objectives.length, 20);
  assert.equal(questions.length, 300);
  assert.equal(new Set(questions.map((question) => question.id)).size, 300);
  assert.equal(new Set(questions.map((question) => question.question)).size, 300);
  assert.equal(questions.filter((question) => question.type === 'fill').length, 60);
  assert.equal(questions.filter((question) => question.type === 'choice').length, 240);
  for (const objective of objectives) {
    const bank = questions.filter((question) => question.objective === objective.id);
    assert.equal(bank.length, objective.weight * 5, objective.id);
    assert.equal(bank.filter((question) => question.type === 'fill').length, objective.weight, objective.id);
  }
  for (const question of questions) {
    assert.ok(question.question.length > 15, question.id);
    assert.ok(question.explanation, question.id);
    if (question.type === 'choice') {
      assert.equal(question.choices.length, 4, question.id);
      assert.equal(new Set(question.choices).size, 4, question.id);
      assert.ok(question.choices[question.answer], question.id);
    } else {
      assert.ok(question.correctAnswer, question.id);
      assert.ok(question.accepted.includes(question.correctAnswer), question.id);
    }
  }
});

test('grading handles correct, blank, wrong, and normalized fill-in answers', () => {
  const allCorrect = Object.fromEntries(questions.map((question) => [question.id, question.type === 'fill' ? question.correctAnswer : question.answer]));
  assert.equal(grade(questions, allCorrect).percent, 100);
  assert.equal(grade(questions, {}).correct, 0);
  assert.equal(grade([questions[0]], { [questions[0].id]: 1 }).correct, 0);
  assert.equal(grade([questions[0]], { [questions[0].id]: 0 }).correct, 1);

  const fill = questions.find((question) => question.type === 'fill' && question.accepted.length > 1);
  assert.ok(fill);
  assert.equal(grade([fill], { [fill.id]: ` ${fill.accepted[1].toUpperCase()} ` }).correct, 1);
  assert.equal(grade([fill], { [fill.id]: 'certainly not correct' }).correct, 0);
  assert.equal(grade(questions, {}).groups['302'].total, 85);
});

test('shuffle preserves values without mutating its input', () => {
  const input = [1, 2, 3, 4];
  const result = shuffled(input, () => 0);
  assert.deepEqual(input, [1, 2, 3, 4]);
  assert.deepEqual([...result].sort(), input);
  assert.notDeepEqual(result, input);
});
