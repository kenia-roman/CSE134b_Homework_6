export default function(config) {
 for (const path of ['style.css','theme.js','github.js','explorer.js','media']) config.addPassthroughCopy(path);
 return {dir:{input:'src',output:'_site',includes:'_includes'}};
}