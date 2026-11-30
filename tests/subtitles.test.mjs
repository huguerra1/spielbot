// Unit tests of toolkit/compose/subtitles.mjs. Run: node --test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chapters, srt, vtt } from '../toolkit/compose/subtitles.mjs';

const cues = [{ start: 0.4, end: 2.5, text: 'Hello, spielbot.' }, { start: 2.1, end: 3661.25, text: 'A second line.' }];

test('srt numbers the cues, uses a comma for milliseconds and ends a cue where the next one starts', () => {
    assert.equal(srt(cues), '1\n00:00:00,400 --> 00:00:02,100\nHello, spielbot.\n\n2\n00:00:02,100 --> 01:01:01,250\nA second line.\n');
});

test('vtt has its header and uses a dot for milliseconds', () => {
    assert.equal(vtt(cues), 'WEBVTT\n\n00:00:00.400 --> 00:00:02.100\nHello, spielbot.\n\n00:00:02.100 --> 01:01:01.250\nA second line.\n');
});

test('chapters start at 0:00 with the video title and list each chapter at its second', () => {
    assert.equal(chapters('My video', [{ start: 6.9, title: 'Adding a task' }, { start: 3725, title: 'Reports' }]),
        '0:00 My video\n0:06 Adding a task\n1:02:05 Reports\n');
});

test('chapters is empty without chapter cards', () => {
    assert.equal(chapters('My video', []), '');
});
