const test=require('node:test');
const assert=require('node:assert/strict');
const nutrition=require('../nutrition-targets.js');
test('100ml nutrients scale to 250ml without converting volume into mass',()=>{
 const sum=nutrition.sumFoods([{amount:250,unit:'ml',food:{unit:'ml',kcal:60,protein:3,carbs:5,fat:3}}]);
 assert.equal(sum.kcal,150);assert.equal(sum.protein,7.5);
});
test('legacy grams and volume can be summed; missing is not zero',()=>{
 const sum=nutrition.sumFoods([{grams:150,food:{kcal:172,protein:3.1,carbs:38.9,fat:.5}},
 {amount:200,food:{unit:'ml',kcal:60,protein:3,carbs:null,fat:3}}]);
 assert.equal(sum.kcal,378);assert.equal(sum.carbs,null);
});
test('allocation keeps volume quantities and never invents grams',()=>{
 const day={planned:[false,false,false],foods:[[{amount:200,unit:'ml',food:{unit:'ml',kcal:60,protein:3,carbs:5,fat:3}}],[],[]]};
 const result=nutrition.allocateDay(day,600);
 assert.equal(result.day.foods[0][0].amount,200);
 assert.equal(result.day.foods[0][0].grams,undefined);
 assert.equal(day.foods[0][0].amount,200);
});
