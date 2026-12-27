import { test } from 'node:test';
import assert from 'node:assert/strict';
import { routeToMissionScreen } from '../src/notifications/routes.ts';
test('screen tujuan statis', () => {
  for (const screen of ['/my-events', '/local', '/push', '/holidays']) assert.deepEqual(routeToMissionScreen({screen}), {pathname:screen});
});
test('detail event dari payload lokal maupun push', () => {
  for (const payload of [{screen:'/event/[id]',eventId:'1'},{screen:'/event',id:1},{screen:'/event/1'}]) {
    assert.deepEqual(routeToMissionScreen(payload), {pathname:'/event/[id]',params:{id:'1'}});
  }
});
test('fallback home untuk data kosong, tidak valid maupun URL tidak diizinkan', () => {
  for (const payload of [{},{screen:'/unknown'},{screen:'https://example.com'},{screen:'/event/[id]'},{screen:'/event',eventId:'../vault'},{screen:'/vault'},{screen:'/event/0'},{screen:'/event',id:0}]) {
    assert.deepEqual(routeToMissionScreen(payload), {pathname:'/'});
  }
});
