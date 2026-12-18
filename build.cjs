const fs=require('fs')
async function build(){
const js=require('esbuild').buildSync({entryPoints:['main.tsx'],nodePaths:require.resolve.paths("react"),bundle:true,write:false,minify:true,define:{SUMMIT:JSON.stringify('data:image/png;base64,'+fs.readFileSync('summit.png').toString('base64')),HILLS:JSON.stringify('data:image/png;base64,'+fs.readFileSync('hills.png').toString('base64')),PORTRAIT:JSON.stringify('data:image/png;base64,'+fs.readFileSync('portrait.png').toString('base64')),RESUME:JSON.stringify('data:application/pdf;base64,'+fs.readFileSync('resume.pdf').toString('base64'))}}).outputFiles[0].text
const {css}=await require('postcss')([require('tailwindcss')({content:['./main.tsx']})]).process(fs.readFileSync('style.css','utf8'),{from:'style.css'})
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html','<!doctype html><html lang="en"><meta charset=utf-8><meta name="viewport" content="width=device-width, initial-scale=1"><title>Dheeraj Singh Chauhan | Full-Stack Developer</title><style>'+css+'</style><body><div id="root"></div><script>'+js.replace(/<\/script/gi,'<\\/script')+'</script></body></html>')
}
build()

