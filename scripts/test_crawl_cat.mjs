async function testCrawlCategory(cat, target = 600) {
  let gcmcontinue = null;
  const items = [];
  let pageNum = 0;

  while (items.length < target && pageNum < 15) {
    pageNum++;
    let url = `https://commons.wikimedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=${encodeURIComponent(cat)}&gcmtype=file&gcmlimit=100&prop=imageinfo&iiprop=url|size|extmetadata&format=json&origin=*`;
    if (gcmcontinue) {
      url += `&gcmcontinue=${encodeURIComponent(gcmcontinue)}`;
    }
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'DigitalMuseumBot/1.0' } });
      const data = await res.json();
      const pages = Object.values(data.query?.pages || {});
      for (const p of pages) {
        if (p.imageinfo && p.imageinfo[0]?.url) {
          const meta = p.imageinfo[0].extmetadata || {};
          items.push({
            title: p.title.replace(/^File:/, '').replace(/\.[^.]+$/, '').replace(/_/g, ' '),
            url: p.imageinfo[0].url,
            date: meta.DateTimeOriginal?.value || meta.DateTime?.value,
            desc: meta.ImageDescription?.value?.slice(0, 100),
            artist: meta.Artist?.value
          });
        }
      }
      console.log(`[${cat}] Page ${pageNum}: cumulative items = ${items.length}`);
      if (data.continue?.gcmcontinue) {
        gcmcontinue = data.continue.gcmcontinue;
      } else {
        break;
      }
    } catch (e) {
      console.error(e.message);
      break;
    }
  }
  console.log(`TOTAL for ${cat}: ${items.length}`);
  if (items.length > 0) {
    console.log('Sample item:', items[0]);
  }
}

async function run() {
  await testCrawlCategory('Category:National_Museum,_New_Delhi', 200);
  await testCrawlCategory('Category:Indian_Museum,_Kolkata', 200);
}

run();
