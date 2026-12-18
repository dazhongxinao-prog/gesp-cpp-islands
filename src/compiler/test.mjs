// Runs the actual packed file with network disabled. No native C++ programs are launched.
import { chromium } from 'playwright-core'
import { build } from 'esbuild'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { strict as assert } from 'node:assert'
import { problems, compare } from '../problems.js'

const dir=await mkdtemp(join(tmpdir(),'gesp-cpp-test-'))
const html=join(dir,'test.html')
const js=(await build({
  stdin:{contents:`import {runCpp,stopCpp} from './index.js'; Object.assign(window,{runCpp,stopCpp})`,
    resolveDir:fileURLToPath(new URL('.',import.meta.url))},
  target:'es2020', minify:true,bundle:true,format:'iife',charset:'utf8',write:false
})).outputFiles[0].text
await writeFile(html,'<!doctype html><meta charset=utf-8><script>'+js.replace(/<\/script/gi,'<\\/script')+'</script>')
const browser=await chromium.launch(process.env.CHROME ? {executablePath:process.env.CHROME} : {channel:'chrome'})
try {
  const ctx=await browser.newContext({offline:true})
  const page=await ctx.newPage()
  const external=[], errors=[]
  page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url())})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>console.log(m.type(),m.text().slice(0,400)))
  await page.goto(pathToFileURL(html).href)
  async function check(test,code,inputs,expected,error) {
    const start=Date.now()
    const actual=await page.evaluate(({code,inputs})=>window.runCpp(code,inputs),{code,inputs})
    console.log(test, Date.now()-start, 'ms',actual.error?.split('\n')[0] || actual.outputs.length+' cases')
    if (error) assert.match(actual.error||'', error)
    else assert.equal(actual.error,undefined,actual.error)
    assert.equal(actual.outputs.length,expected.length)
    for (let i=0;i<expected.length;i++) assert(compare(actual.outputs[i],expected[i]),JSON.stringify({test,input:inputs[i],out:actual.outputs[i],expected:expected[i]}))
  }
  const cpp=main=>'#include <iostream>\nusing namespace std;\nint main(){'+main+'}'
  await check('C++11 / UTF-8 / fresh globals',cpp('static int k=0; string s; getline(cin,s); cout<<__cplusplus<<" "<<++k<<" "<<s;'),['蓝色的海','星星 12'],['201103 1 蓝色的海','201103 1 星星 12'])
  await check('headers',`#include <bits/stdc++.h>
using namespace std;
int main(){vector<int> v={4,2,3}; sort(v.begin(),v.end()); for(int x:v) cout<<x; }`,[''],['234'])
  await check('EOF / scanf / printf',`#include <cstdio>
int main(){int n=0,x; while(scanf("%d",&x)==1)n+=x;printf("%d",n);}`,['','-5 3','12\n11'],['0','-2','23'])
  await check('temporary files',`#include <fstream>
#include <iostream>
using namespace std;
int main(){ifstream older("c.txt"); cout << older.good(); ofstream out("c.txt"); out<<123; out.close(); ifstream in("c.txt"); int a=0; in>>a; cout<<a;}`,['',''],['0123','0123'])
  await check('exceptions',`#include <iostream>
#include <stdexcept>
int main(){try{throw std::runtime_error("Oops");}catch(const std::exception& e){std::cout<<e.what();}}`,[''],['Oops'])
  await check('syntax',cpp('cout<<5'),[''],[],/第 3 行.*\n.*分号/)
  await check('VLA',cpp('int n;cin>>n;int x[n];'),['1'],[],/编译未通过/)
  await check('runtime error',cpp('int n;cin>>n;cout<<7/n;'),['1','2','0'],['7','3'],/第 3 组运行出错/)
  await check('nonzero return',cpp('return 2;'),[''],[],/返回了 2/)
  await check('output limit',cpp('for (;;) cout<<"0000000000";'),[''],[],/64 KiB/)
  await check('time limit',cpp('int n; cin>>n; if(n)for(;;){} cout<<"OK";'),['0','1'],['OK'],/第 2 组运行超时/)
  await check('after timeout',cpp('cout<<"OK";'),[''],['OK'])
  const stopped=await page.evaluate(async () => {
    const first=window.runCpp('int main(){for(;;){}}',[''])
    const other=await window.runCpp('int main(){}',[''])
    window.stopCpp()
    return [await first,other]
  })
  assert.match(stopped[0].error,/停止/)
  assert.match(stopped[1].error,/还没结束/)
  if(!process.argv.includes('--quick')) {
    for (const {title,solution,tests} of problems) await check(title,solution,tests.map(t=>t[0]),tests.map(t=>t[1]))
    console.log('Verified',problems.length,'solutions and',problems.reduce((n,p)=>n+p.tests.length,0),'fixtures.')
  }
  assert.deepEqual(external,[])
  assert.deepEqual(errors,[])
  console.log('All checks passed offline from file://')
} finally {
  await browser.close()
  await rm(dir,{recursive:true,force:true})
}
