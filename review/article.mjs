// No client-supplied repository paths, commits, branches or executable files.
export class Problem extends Error {
  constructor(message, status=400) { super(message); this.status=status }
}
function requireValue(value, msg='原稿に使えない書式があります。') {
  if (!value) throw new Problem(msg)
}
const utf8 = new TextEncoder()
export async function digest(data) {
  const sha = await crypto.subtle.digest('SHA-256', typeof data==='string' ? utf8.encode(data) : data)
  return Array.from(new Uint8Array(sha), b=>b.toString(16).padStart(2,'0')).join('')
}
const categories = 'common design engineering art sound projects planning tools scenario'.split(' ')
const allowed = new Set('p div span b strong i em u s a img br h2 h3 ul ol li pre code blockquote table thead tbody tr td th details summary mark figure figcaption hr sub sup'.split(' '))
const attrs = {
  a: {href:/^(?:#[-\p{L}\p{N}_%./]+|https:\/\/[^\\\s"<>]+|downloads\/(?:plan|spec)\.(?:pdf|pptx))$/u,name:/^[\p{L}\p{N}_-]+$/u,download:/^$/,target:/^_blank$/,rel:/^noopener$/},
  img: {src:/^(images|diagrams)\/[A-Za-z0-9_-]+\.png$/,alt:/\S/,width:/^\d{1,4}$/,height:/^\d{1,4}$/},
  figure: {'data-motion':/^(commit|branch|revert|coroutine|vector|diagonal|physics|door|camera|anchor|state|score)$/},
  ol: {start:/^\d{1,4}$/}, details:{open:/^$/}, mark:{title:/\S/},
  td: {colspan:/^\d{1,2}$/,rowspan:/^\d{1,2}$/}
}
attrs.th=attrs.td
// Only accept the quoted, balanced subset emitted by the editor. Reject unknown markup.
export function inspect(body) {
  const stack=[], images=new Set()
  const tag=/<(\/?)([a-z0-9]+)/y, attribute=/ ([a-z-]+)="([^"<>]*)"/y
  for (let at=body.indexOf('<');at!==-1;at=body.indexOf('<',tag.lastIndex)) {
    tag.lastIndex=at
    const match=tag.exec(body)
    requireValue(match && allowed.has(match[2]))
    const [,end,name]=match
    if (end) {
      requireValue(stack.pop()===name && body[tag.lastIndex++]==='>')
      continue
    }
    const values=Object.create(null)
    while (body[tag.lastIndex]!=='>') {
      attribute.lastIndex=tag.lastIndex
      const pair=attribute.exec(body)
      requireValue(pair)
      tag.lastIndex=attribute.lastIndex
      const [,key,value]=pair
      const rule=key==='class' ? /^(setup-flow|support|language-[a-z0-9-]+|task-index|checkpoint)$/ : attrs[name]?.[key]
      requireValue(rule instanceof RegExp && rule.test(value) && !Object.hasOwn(values,key))
      values[key]=value
    }
    tag.lastIndex++
    if (name==='img') {
      requireValue(values.src && values.alt,'画像とその説明を確認してください。')
      images.add(values.src)
    }
    if (!['img','br','hr'].includes(name)) stack.push(name)
    requireValue(stack.length<80)
  }
  requireValue(!stack.length)
  return images
}

async function verifyImage(path, encoded) {
  const message='画像を読み込めません。画像を挿入し直してください。'
  requireValue(/^images\/editor-[0-9a-f]{20}\.png$/.test(path) && typeof encoded==='string',message)
  let bytes
  try { bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(encoded):Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)) }
  catch { throw new Problem(message) }
  const view=new DataView(bytes.buffer)
  requireValue(bytes.length>=57 && view.getUint32(0)===0x89504e47 && view.getUint32(4)===0x0d0a1a0a &&
    view.getUint32(8)===13 && view.getUint32(12)===0x49484452 &&
    [16,20].every(i=>view.getUint32(i)>0 && view.getUint32(i)<=1800) &&
    view.getUint32(bytes.length-8)===0x49454e44 && view.getUint32(bytes.length-4)===0xae426082 &&
    path==='images/editor-'+(await digest(bytes)).slice(0,20)+'.png',message)
}

const canonical=s=>s.normalize('NFKC').toLowerCase().replace(/\s/g,'')
export async function prepare(draft, source, index, paths) {
  const {slug,title,body,cat,assets,base}=draft||{}
  requireValue(typeof slug==='string' && /^[a-zA-Z0-9-]{1,90}$/.test(slug) &&
    typeof title==='string' && title.trim() && title.length<=140 && !/[\p{Cc}\p{Cf}]/u.test(title) &&
    typeof body==='string' && body.trim() && body.length<=160000 && !body.includes('\0') &&
    categories.includes(cat) && assets && typeof assets==='object' && !Array.isArray(assets),
    'タイトル・カテゴリー・本文を確認してください。タイトルは140文字までです。')
  const images=inspect(body)
  requireValue(images.size||body.replace(/<[^>]+>/g,'').trim(),'記事の本文を入力してください。')
  const uploads=Object.keys(assets)
  requireValue(uploads.length<=10 && uploads.every(path=>images.has(path)),'新しい画像は10枚までです。')
  const library=JSON.parse(source.slice('const library='.length).trimEnd().slice(0,-1))
  const existing=Object.hasOwn(library,slug)?library[slug]:null
  const path='articles/'+slug+'.html'
  if (existing) {
    requireValue(base===await digest(JSON.stringify(existing)),'編集中に元の記事が更新されました。最新版と下書きを確認してください。')
  } else {
    requireValue(base===null && /^(?:Draft-[a-f0-9-]{36}|Sample-Story(?:-[a-f0-9-]{36})?)$/.test(slug) && !paths.has(path))
  }
  for (const [k,item] of Object.entries(library)) {
    if (k!==slug) requireValue(![item.title,item.label].some(t=>canonical(t)===canonical(title)), '同じタイトルの記事があります。')
  }
  const entry={title,label:existing?.title===title?existing.label:title,cat:categories.indexOf(cat),body}
  requireValue(JSON.stringify(existing)!==JSON.stringify(entry),'元の記事から変更がありません。')
  library[slug]=entry
  const files=[]
  for (const image of images) {
    if (paths.has('docs/'+image)) continue
    await verifyImage(image,assets[image])
    files.push({path:'docs/'+image,base64:assets[image]})
  }
  const lib='const library='+JSON.stringify(library,null,1)+';\n'
  const version=(await digest(lib)).slice(0,12)
  const rows=Object.entries(library).map(([key,a])=>[key,a.label,categories[a.cat]])
  const escaped=title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  if (!/library\.js\?v=[a-f0-9]{12}/.test(index)) throw new Error('Missing library reference')
  files.push({path,content:'<h1>'+escaped+'</h1>\n\n'+body+'\n'},
             {path:'articles.json',content:JSON.stringify(rows,null,2)+'\n'},
             {path:'docs/library.js',content:lib},
             {path:'docs/index.html',content:index.replace(/library\.js\?v=[a-f0-9]{12}/,'library.js?v='+version)})
  return files
}
