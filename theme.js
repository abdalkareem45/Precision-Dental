const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');

document.documentElement.dataset.theme = 'dark';
if (colorSchemeMeta) colorSchemeMeta.content = 'dark';
