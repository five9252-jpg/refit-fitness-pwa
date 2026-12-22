// PACEFIT: local-only OCR. Only public runtime/model downloads leave the device.
const SDK='https://cdn.jsdelivr.net/npm/@paddleocr/paddleocr-js@0.4.2/+esm';
const BASE='https://paddle-model-ecology.bj.bcebos.com/paddlex/official_inference_model/paddle3.0.0/';
const assets={
 'PP-OCRv5_mobile_det':{bytes:4843520,sha:'781056046c9ed77a15c94681605db6a0f62317c2e9cce6931c71da2478d4bc30'},
 'korean_PP-OCRv5_mobile_rec':{bytes:13537280,sha:'568ed8b43a260adc9f484d92105e425ea8cddf8ce16940c177bc12864cfb0eb0'}
};
let engine;
async function modelFetch(input,options){
 const url=String(input),name=Object.keys(assets).find(n=>url===BASE+n+'_onnx_infer.tar');
 if(!name)throw Error('허용하지 않은 모델 주소예요.');
 let cache;try{cache=await caches.open('pacefit-paddle-models-v1');}catch{}
 let response=await cache?.match(url);if(!response)response=await fetch(url,options);
 if(!response.ok)throw Error('인식 모델을 내려받지 못했어요.');
 const bytes=await response.arrayBuffer(),expected=assets[name];
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
 if(bytes.byteLength!==expected.bytes||hash!==expected.sha){await cache?.delete(url);throw Error('인식 모델 확인에 실패했어요.');}
 const verified=new Response(bytes);try{await cache?.put(url,verified.clone());}catch{}
 return verified;
}
self.onmessage=async({data})=>{
 try{
  if(data.op==='init'){
   const {PaddleOCR}=await import(SDK);
   engine=await PaddleOCR.create({worker:false,fetch:modelFetch,
    textDetectionModelName:'PP-OCRv5_mobile_det',textDetectionModelAsset:{url:BASE+'PP-OCRv5_mobile_det_onnx_infer.tar'},
    textRecognitionModelName:'korean_PP-OCRv5_mobile_rec',textRecognitionModelAsset:{url:BASE+'korean_PP-OCRv5_mobile_rec_onnx_infer.tar'},
    ortOptions:{backend:'wasm',numThreads:1,wasmPaths:'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.24.3/dist/'}});
   // The SDK's non-worker entry uses document/canvas. Use its worker conversion
   // approach here so the whole engine can be terminated immediately on cancel.
   if(typeof OffscreenCanvas!=='function'||typeof createImageBitmap!=='function')throw Error('이 기기는 기존 인식 방식을 사용하세요.');
   engine.sourceToMat=async(cv,blob)=>{
    const bitmap=await createImageBitmap(blob),canvas=new OffscreenCanvas(bitmap.width,bitmap.height);
    try{const ctx=canvas.getContext('2d');ctx.drawImage(bitmap,0,0);const image=ctx.getImageData(0,0,canvas.width,canvas.height),mat=cv.matFromArray(image.height,image.width,cv.CV_8UC4,image.data);return {width:image.width,height:image.height,mat,dispose(){mat.delete();}};}
    finally{bitmap.close();canvas.width=canvas.height=0;}
   };
   self.postMessage({id:data.id,ready:true});
  }else if(data.op==='read'){
   if(!engine)throw Error('인식 도구를 먼저 준비하세요.');
   const result=await engine.predict(data.blob);
   self.postMessage({id:data.id,items:result[0]?.items||[]});
  }
 }catch(e){self.postMessage({id:data.id,error:e?.message||'인식 도구를 실행하지 못했어요.'});}
};
