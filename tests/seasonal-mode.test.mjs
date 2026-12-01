import test from 'node:test';
import assert from 'node:assert/strict';
import { publicFallbackSnapshot, buildSocialManifest } from '../scripts/refresh-social-graphics.mjs';
const snapshot={schemaVersion:'v2',generatedAt:'2026-12-01',venues:[{venue_id:'bar',venue_type:'cal_bar'},{venue_id:'community',venue_type:'community_location'}],games:[{game_id:'g',game_status:'completed'}],watchParties:[],fanCounts:[],venueHistoryCounts:[],venueSeasonCounts:[],fanExperiences:[],siteMode:'directory'};
test('optional seasonal mode accepts only the two public enum values',()=>{
  assert.equal(publicFallbackSnapshot(snapshot).siteMode,'directory');
  assert.equal(publicFallbackSnapshot({...snapshot,siteMode:'football'}).siteMode,'football');
  assert.throws(()=>publicFallbackSnapshot({...snapshot,siteMode:'private'}),/siteMode/);
  assert.throws(()=>publicFallbackSnapshot({...snapshot,privateField:'x'}),/unexpected public fields/);
  const {siteMode,...legacy}=snapshot;
  assert.equal('siteMode' in publicFallbackSnapshot(legacy),false);
});
test('directory metadata is reversible and keeps game cards for historical links',()=>{
  const runtime={indexHtml:'<div id="directory-splash-copy">',core:{selectDefaultGame:games=>games[0],gameRouteParam:()=> 'pittsburgh'},config:{schedule:{homeTimeZone:'America/Los_Angeles'},terminology:{designatedVenuePlural:'Cal Bars'},brand:{assets:{socialCardsDirectory:'assets/social-cards'}}}};
  const models=[{gameId:'g',slug:'pittsburgh',title:'Pittsburgh',locationCount:2,watchPartyCount:0,imagePath:'assets/social-cards/pittsburgh.png'}];
  const directory=buildSocialManifest(snapshot,models,runtime);
  assert.equal(directory.directory.locations_mapped,1);
  assert.equal(directory.games.length,1);
  assert.equal(buildSocialManifest({...snapshot,siteMode:'football'},models,runtime).directory,undefined);
  assert.equal(buildSocialManifest(snapshot,models,{...runtime,indexHtml:''}).directory,undefined);
});
