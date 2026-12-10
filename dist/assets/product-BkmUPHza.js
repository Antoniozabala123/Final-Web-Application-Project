import{a as e,i as t,n,o as r,r as i,s as a,t as o}from"./cart-E80vdccW.js";window.PRINT_SOLUTIONS_CONFIG={cloudinary:{cloudName:`t5ft7byh`,uploadPreset:`printsolutions_unsigned`},emailjs:{serviceId:`service_bi73d58`,templateId:`template_g3rdltn`,publicKey:`YhGDu_fmTjp09Ik-O`},appsScriptUrl:``,googleSheetUrl:`https://docs.google.com/spreadsheets/d/1tnsFQ0ov87SpTPQotBm769IWghpO9hc4u_okCiRTLN4/edit?pli=1&gid=0#gid=0`};var s=`printSolutions.requests.v1`;function c(){return window.PRINT_SOLUTIONS_CONFIG||{}}function l(){let e=localStorage.getItem(s);if(!e)return[];try{let t=JSON.parse(e);if(!Array.isArray(t))throw Error(`Stored requests are not a list.`);return t}catch(e){throw Error(`Could not read saved requests: ${e.message}`)}}function u(e){try{localStorage.setItem(s,JSON.stringify(e))}catch(e){throw Error(`Could not save this request in the browser: ${e.message}`)}}function d(){return crypto.randomUUID?crypto.randomUUID():`PS-${Date.now()}-${Math.random().toString(16).slice(2,8)}`}async function f(){let e=await fetch(`data/products.json`);if(!e.ok)throw Error(`Catalog could not be loaded (HTTP ${e.status}).`);let t=await e.json();if(!t||!Array.isArray(t.products)||!t.currency)throw Error(`The catalog data has an invalid format.`);return t}function p(e,t){let n=l(),r=n.findIndex(t=>t.id===e);if(r<0)throw Error(`The selected request was not found.`);return n[r]={...n[r],...t},u(n),n[r]}async function m(e,t){let n=await fetch(e,{method:`POST`,body:JSON.stringify({action:`create`,record:t})});if(!n.ok)throw Error(`Google Apps Script returned HTTP ${n.status}.`);if((await n.json()).ok!==!0)throw Error(`Google Apps Script did not confirm that the request was saved.`)}async function h(e,t){let n=await fetch(`https://api.emailjs.com/api/v1.0/email/send`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({service_id:e.serviceId,template_id:e.templateId,user_id:e.publicKey,template_params:{request_id:t.id,request_type:t.type,customer_name:t.customer.name,customer_email:t.customer.email,customer_phone:t.customer.phone||`Not provided`,request_summary:JSON.stringify(t,null,2)}})});if(!n.ok){let e=await n.text();throw Error(`EmailJS returned HTTP ${n.status}: ${e}`)}}async function g(e){if(!e||![`order`,`quote`].includes(e.type))throw Error(`Choose whether this is an order or a quote request.`);if(!e.customer||!e.customer.name||!e.customer.email)throw Error(`A customer name and email address are required.`);if(!Array.isArray(e.items)||e.items.length===0)throw Error(`Add at least one product before submitting.`);let t=c(),n=t.emailjs||{};if(Object.values(n).some(Boolean)&&!(n.serviceId&&n.templateId&&n.publicKey))throw Error(`EmailJS configuration is incomplete. Set serviceId, templateId, and publicKey in js/config.js.`);let r={...e,id:d(),createdAt:new Date().toISOString(),status:`Received`,delivery:`pending`};u([r,...l()]);let i=[];if(t.appsScriptUrl&&i.push({name:`Google Sheets`,run:()=>m(t.appsScriptUrl,r)}),n.serviceId&&n.templateId&&n.publicKey&&i.push({name:`EmailJS`,run:()=>h(n,r)}),i.length===0)return p(r.id,{delivery:`local-demo`}),{record:r,mode:`local-demo`,integrations:[]};let a=await Promise.all(i.map(async e=>{try{return await e.run(),{name:e.name,ok:!0}}catch(t){return{name:e.name,ok:!1,error:t}}})),o=a.filter(e=>!e.ok);if(o.length>0){p(r.id,{delivery:`failed`});let e=o.map(e=>`${e.name}: ${e.error.message}`).join(`; `);throw Error(`Request ${r.id} was saved in this browser, but delivery failed. ${e}`)}return p(r.id,{delivery:`sent`}),{record:r,mode:`sent`,integrations:a.map(e=>e.name)}}function _(e){return String(e).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e])}function v(e,t){return e.map(e=>{let n=e.id===t?` selected`:``;return`<option value="${_(e.id)}"${n}>${_(e.name)}</option>`}).join(``)}function y(e,t={}){let n=e.materials[0].id,r=e.sizes[0].id,i=e.finishes[0].id;return`
    <div class="config-grid">
      <label>
        Size
        <select name="size" required>
          ${v(e.sizes,t.size||r)}
        </select>
      </label>
      <label>
        Material
        <select name="material" required>
          ${v(e.materials,t.material||n)}
        </select>
      </label>
      <label>
        Finish
        <select name="finish" required>
          ${v(e.finishes,t.finish||i)}
        </select>
      </label>
      <label>
        Quantity
        <input name="quantity" type="number" min="${e.minQuantity}" step="1"
          value="${Number(t.quantity)||e.minQuantity}" required>
        <small>Minimum quantity: ${e.minQuantity}</small>
      </label>
    </div>
    <label class="field-label">
      Job notes <span class="optional-label">(optional)</span>
      <textarea name="notes" rows="3" maxlength="500"
        placeholder="Add artwork, finishing, or delivery notes">${_(t.notes||``)}</textarea>
    </label>
    <p class="product-note">${_(e.notes||``)}</p>
    <p class="lead-time"><strong>Typical lead time:</strong> ${_(e.leadTime||`Confirm with the shop`)}</p>
  `}function b(e){return String(e).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e])}function x(t,n){let i=document.querySelector(`#product-dialog`),s=document.querySelector(`#product-detail-content`);if(!i||!s)throw Error(`The product details dialog is missing from this page.`);let c=null,l=null;function u(e){let t=new FormData(e),n=c.sizes.find(e=>e.id===t.get(`size`)),r=c.materials.find(e=>e.id===t.get(`material`)),i=c.finishes.find(e=>e.id===t.get(`finish`));return{size:n.id,sizeName:n.name,material:r.id,materialName:r.name,finish:i.id,finishName:i.name,quantity:Number(t.get(`quantity`)),notes:String(t.get(`notes`)||``).trim()}}function d(e){let t=s.querySelector(`#configuration-price`),n=s.querySelector(`[type="submit"]`),i=r(c,u(e));return i.status===`priced`?(t.textContent=`Estimated subtotal: ${a(i.total)} (${a(i.unitPrice)} each)`,t.className=`price-result`,n.textContent=l?`Save changes`:`Add to cart`):i.status===`quote`?(t.textContent=`${i.message} Add this item to your quote request.`,t.className=`price-result quote-result`,n.textContent=l?`Save quote item`:`Add to quote list`):(t.textContent=i.message,t.className=`price-result error`,n.textContent=l?`Save changes`:`Add to cart`),i}function f(t,a=null){c=t,l=a?.id||null;let f=a?.configuration||{},p=b(t.category);s.innerHTML=`
      <div class="detail-layout">
        <div class="detail-image-wrap">
          <img class="detail-image" src="${b(t.image)}" alt="${b(t.name)}">
        </div>
        <div class="detail-copy">
          <p class="eyebrow">${p}</p>
          <h2 id="product-dialog-title">${b(t.name)}</h2>
          <p>${b(t.description)}</p>
          <form id="product-config-form">
            ${y(t,f)}
            <p id="configuration-price" class="price-result" aria-live="polite"></p>
            <div class="dialog-actions">
              <button type="submit" class="button button-primary">${l?`Save changes`:`Add to cart`}</button>
              <button type="button" class="button button-secondary" data-close-dialog>Close</button>
            </div>
          </form>
        </div>
      </div>
    `,i.setAttribute(`aria-labelledby`,`product-dialog-title`);let m=s.querySelector(`.detail-image`);m.addEventListener(`error`,()=>{m.src=`image/products/placeholder.svg`},{once:!0});let h=s.querySelector(`#product-config-form`);h.addEventListener(`input`,()=>d(h)),h.addEventListener(`change`,()=>d(h)),s.querySelector(`[data-close-dialog]`).addEventListener(`click`,()=>i.close()),h.addEventListener(`submit`,a=>{if(a.preventDefault(),!h.reportValidity())return;let s=u(h),c=r(t,s);if(c.status===`invalid`){d(h);return}let f={id:l||void 0,productId:t.id,name:t.name,image:t.image,currency:`USD`,configuration:s,price:c};l?e(l,f):o(f),i.close(),n?.()}),d(h),i.open||i.showModal()}return i.addEventListener(`click`,e=>{e.target===i&&i.close()}),{open:f}}async function S(e){if(!e.notes?.trim()&&!e.items.some(e=>e.price?.status===`quote`))throw Error(`Add a note describing the custom specifications you want quoted.`);return g({...e,type:`quote`})}var C=0xa00000,w=new Set([`image/jpeg`,`image/png`,`image/webp`,`application/pdf`]);async function T(e){if(!w.has(e.type))throw Error(`Choose a JPG, PNG, WebP, or PDF file.`);if(e.size>C)throw Error(`Each artwork file must be 10 MB or smaller.`);let t=window.PRINT_SOLUTIONS_CONFIG?.cloudinary||{};if(!t.cloudName||!t.uploadPreset)throw Error(`Cloudinary is not configured. Remove the attachment or configure js/config.js before uploading.`);let n=new FormData;n.append(`file`,e),n.append(`upload_preset`,t.uploadPreset),n.append(`folder`,`print-solutions`);let r=`https://api.cloudinary.com/v1_1/${encodeURIComponent(t.cloudName)}/auto/upload`,i=await fetch(r,{method:`POST`,body:n}),a=await i.json();if(!i.ok||!a.secure_url)throw Error(a.error?.message||`Cloudinary upload failed (HTTP ${i.status}).`);return{name:e.name,url:a.secure_url,publicId:a.public_id}}function E(e,t,n){e.textContent=t,e.className=`form-status ${n}`}function D(e,t,n){if(e.length===0){t.textContent=`Your order summary will appear here.`;return}let r=e.some(e=>e.price?.status===`quote`),i=e.reduce((e,t)=>e+(t.price?.status===`priced`?t.price.total:0),0),o=r||n===`quote`?`The shop will confirm a final quote.`:`Estimated subtotal: ${a(i)}`;t.textContent=`${e.length} item(s). ${o} No online payment is collected.`}function O(e){let t=document.querySelector(`#checkout-form`),r=document.querySelector(`#cart-items`),a=document.querySelector(`#checkout-summary`),o=document.querySelector(`#checkout-status`),s=document.querySelector(`#request-type`);if(!t||!r||!a||!o||!s)return;function c(){D(i(),a,s.value)}s.addEventListener(`change`,c),window.addEventListener(`cart:change`,c),c(),t.addEventListener(`submit`,async e=>{e.preventDefault();let r=i();if(r.length===0){E(o,`Add at least one product before submitting.`,`error`);return}let a=new FormData(t),l=Array.from(t.querySelector(`[name="artwork"]`).files||[]),u=[],d=t.querySelector(`[type="submit"]`);d.disabled=!0,E(o,l.length?`Uploading artwork and submitting...`:`Submitting request...`,`pending`);try{for(let e of l)u.push(await T(e));let e=s.value===`quote`||r.some(e=>e.price?.status===`quote`)?`quote`:`order`,i={type:e,customer:{name:String(a.get(`name`)).trim(),email:String(a.get(`email`)).trim(),phone:String(a.get(`phone`)||``).trim()},items:r,notes:String(a.get(`notes`)||``).trim(),attachments:u},c=e===`quote`?await S(i):await g(i);n(),t.reset();let d=c.mode===`local-demo`?`Request ${c.record.id} saved in this browser only (demo mode). Email and spreadsheet integrations are not configured.`:`Request ${c.record.id} was sent through ${c.integrations.join(` and `)}.`;E(o,d,c.mode===`local-demo`?`notice`:`success`)}catch(e){E(o,e.message,`error`)}finally{d.disabled=!1,c()}})}function k(e){return String(e).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e])}function A(e){let t=e.priceTiers?.[0];return t?`From ${a(t.unitPrice)} per item`:`Custom quote`}function j(e){let n=e.products,r=new Map(n.map(e=>[e.id,e])),a=document.querySelector(`#product-grid`),o=document.querySelector(`#catalog-status`),s=document.querySelector(`#catalog-search`),c=document.querySelector(`#catalog-category`),l=document.querySelector(`#cart-items`),u=document.querySelector(`#catalog-notice`),d=new URLSearchParams(window.location.search),f=x(r,h);u&&(u.textContent=e.notice),s.value=d.get(`q`)||``;let p=[...new Set(n.map(e=>e.category))].sort();c.innerHTML+=p.map(e=>`<option value="${k(e)}">${k(e)}</option>`).join(``),c.value=d.get(`category`)||``;function m(){let e=s.value.trim().toLowerCase(),t=c.value,r=n.filter(n=>{let r=!t||n.category===t,i=`${n.name} ${n.category} ${n.description}`.toLowerCase();return r&&i.includes(e)});o.textContent=`${r.length} product${r.length===1?``:`s`} found`,r.length===0?a.innerHTML=`<p class="empty-state">No products match your search. Try another term or category.</p>`:(a.innerHTML=r.map(e=>`
      <article class="product-card">
        <button type="button" class="product-card-open" data-open-product="${k(e.id)}">
          <img src="${k(e.image)}" alt="" loading="lazy">
          <span class="product-card-body">
            <span class="product-category">${k(e.category)}</span>
            <strong>${k(e.name)}</strong>
            <span class="product-description">${k(e.description)}</span>
            <span class="product-price">${A(e)}</span>
          </span>
        </button>
        <button type="button" class="button button-primary product-configure" data-open-product="${k(e.id)}">
          View and configure
        </button>
      </article>
    `).join(``),a.querySelectorAll(`img`).forEach(e=>{e.addEventListener(`error`,()=>{e.src=`image/products/placeholder.svg`},{once:!0})}))}function h(){t(l,r,{onEdit:e=>{let t=i().find(t=>t.id===e),n=r.get(t.productId);if(!n)throw Error(`This cart item is no longer in the catalog.`);f.open(n,t)}})}a.addEventListener(`click`,e=>{let t=e.target.closest(`[data-open-product]`);if(!t)return;let n=r.get(t.dataset.openProduct);n?f.open(n):o.textContent=`That product could not be found in the catalog.`}),s.addEventListener(`input`,m),c.addEventListener(`change`,m),window.addEventListener(`cart:change`,h),m(),h(),O(r)}var M=document.querySelector(`#catalog-status`);f().then(j).catch(e=>{M&&(M.textContent=e.message)});