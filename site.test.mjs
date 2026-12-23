import { readFileSync, existsSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const pages = {
  "https://papilisle.com/cloakedit/": "docs/index.html",
  "https://papilisle.com/cloakedit/privacy/": "docs/privacy/index.html",
};
const read = (file) => readFileSync(file, "utf8");
const home = read("docs/index.html");
const policy = read("docs/privacy/index.html");

test("assets and links resolve under the project path", () => {
  for (const [base, file] of Object.entries(pages)) {
    const html = read(file);
    for (const [, target] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      if (/^(https:|mailto:|\?)/.test(target)) continue;
      if (/^\/\?lang=(en|zh)$/.test(target)) continue;
      const url = new URL(target, base);
      assert.ok(url.pathname.startsWith("/cloakedit/"), file + ": " + target);
      let path = "docs/" + url.pathname.slice("/cloakedit/".length);
      if (path.endsWith("/")) path += "index.html";
      assert.ok(existsSync(path), file + ": " + target);
      if (url.hash) {
        const id = url.hash.slice(1);
        assert.ok(read(path).includes('id="' + id + '"'), file + ": " + target);
      }
    }
  }
});

test("both pages have both languages, a switch and the shared theme", () => {
  for (const html of [home, policy]) {
    for (const lang of ["en", "zh"]) assert.ok(html.includes('href="?lang=' + lang + '"'));
    assert.match(html, /papilisle\.theme/);
    assert.match(html, /<button[^>]+id="theme"/);
    assert.match(html, /深色模式/);
    assert.match(html, /Dark mode/);
  }
  for (const lang of ["en", "zh"]) assert.match(home, new RegExp('<h1>[^]*?lang="' + lang + '"'));
  assert.match(policy, /<article lang="en"/);
  assert.match(policy, /<article lang="zh"/);
});

test("the homepage links to the policy, support and terms", () => {
  assert.match(home, /href="privacy\/"/);
  assert.match(home, /href="mailto:papilisle@gmail\.com"/);
  assert.match(home, /href="https:\/\/github\.com\/papilisle\/cloakedit\/issues"/);
  assert.match(home, /stdeula/);
});

const [en, zh] = policy.split('<article lang="zh"');

test("the policy states that no data is collected", () => {
  assert.match(en, /doesn’t collect any data/);
  assert.match(zh, /不收集任何数据/);
});

test("the policy explains face templates in the Keychain in both languages", () => {
  for (const pattern of [/face template/, /iOS Keychain/, /not synced through\s+iCloud Keychain/, /Apart from these thumbnails/, /up to 10 <strong>face templates<\/strong> per person/, /Settings → Face preferences/]) {
    assert.match(en, pattern);
  }
  for (const pattern of [/人脸特征/, /iOS 钥匙串/, /不通过 iCloud\s+钥匙串同步/, /不会另存照片/, /最多 10 组/, /设置 → 人物偏好/]) {
    assert.match(zh, pattern);
  }
  assert.match(en, /face thumbnail/);
  assert.match(zh, /人脸小头像/);
  assert.match(en, /never sent to us/);
  assert.match(zh, /绝不会发送给我们/);
  assert.match(en, /iPhone or iPad/);
  assert.match(zh, /iPhone 或 iPad/);
});

test("the homepage says saved people keep only a small face thumbnail", () => {
  assert.equal(home.match(/only a small face thumbnail/gi)?.length, 2);
  assert.equal(home.match(/只另存一张小头像/g)?.length, 2);
  assert.doesNotMatch(home, /no photo|不另存照片/i);
});

test("the policy lists the three Pro products with subscription terms", () => {
  for (const text of [en, zh]) {
    for (const price of ["US$2.99", "US$14.99", "US$29.99"]) assert.ok(text.includes(price), price);
    assert.match(text, /stdeula/);
    assert.match(text, /24/);
    assert.match(text, /7/);
  }
  assert.match(en, /renew automatically/);
  assert.match(en, /Restore purchases/);
  assert.match(zh, /自动续订/);
  assert.match(zh, /恢复购买/);
});

test("the policy gives a contact address and an update date", () => {
  for (const text of [en, zh]) assert.match(text, /mailto:papilisle@gmail\.com/);
  assert.match(en, /Updated [A-Z][a-z]+ \d+, 20\d\d/);
  assert.match(zh, /更新于 20\d\d 年 \d+ 月 \d+ 日/);
});

test("the studio butterfly link appears in the header and footer in both languages", () => {
  for (const html of [home, policy]) {
    for (const section of ["header", "footer"]) {
      const markup = html.split("<" + section + " ")[1].split("</" + section + ">")[0];
      const links = Array.from(markup.matchAll(/<a\s+([^>]*class="studio"[^>]*)>/g));
      assert.equal(links.length, 2);
      for (const lang of ["en", "zh"]) {
        assert.ok(links.some(([, attrs]) => attrs.includes('lang="' + lang + '"') && attrs.includes('href="/?lang=' + lang + '"')));
      }
    }
  }
});

const screens = ["photo-scan", "scan-list", "photo-editor", "face-editor", "people", "photo-exif", "video-timeline", "frames-batch"];

test("each feature links to a real screenshot in both app languages", () => {
  const tour = home.split('id="features"')[1].split("<dialog ")[0];
  const links = Array.from(tour.matchAll(/<a\s+([^>]+)>\s*<img\s+([^>]+)\/>/g));
  assert.equal(links.length, screens.length * 2);
  for (const screen of screens) {
    for (const lang of ["en", "zh"]) {
      const url = "assets/screens/" + lang + "-" + screen + ".webp";
      assert.ok(
        links.some(
          ([, a, img]) =>
            a.includes('lang="' + lang + '"') && a.includes('href="' + url + '"') && img.includes('src="' + url + '"'),
        ),
        url,
      );
      const file = readFileSync("docs/" + url);
      assert.equal(file.toString("ascii", 8, 12), "WEBP");
      assert.ok(file.length < 300000, url);
      if (home.includes("data-dark-screens")) {
        const dark = readFileSync("docs/assets/screens/dark/" + lang + "-" + screen + ".webp");
        assert.equal(dark.toString("ascii", 8, 12), "WEBP");
      }
    }
  }
});

test("the screenshot viewer and topic links are in place", () => {
  assert.match(home, /<dialog /);
  for (const id of ["photos", "faces", "videos", "advanced"]) {
    assert.ok(home.includes('href="#' + id + '"'));
    assert.ok(home.includes('<section id="' + id + '"'));
  }
});

test("advanced tools are described without plan names or prices", () => {
  const advanced = home.split('<section id="advanced"')[1].split("</section>")[0];
  for (const text of ["魔法选中", "Magic select", "多图批量处理", "视频剪辑与导出", "实况照片", "GIF", "Live Photo", "全片自动扫描", "智能选帧", "本机人物"]) assert.ok(advanced.includes(text), text);
  assert.equal(home.match(/\bPro\b|US\$|免费版|付费/g), null);
});

test("the homepage offers the App Store link and its QR code", () => {
  assert.equal(home.match(/href="https:\/\/apps\.apple\.com\/app\/id6846910376"/g)?.length, 2);
  assert.match(home, /<img src="assets\/app-store-qr\.svg"/);
  for (const text of ["去 App Store 下载", "Get it on the App Store", "扫码下载", "Scan to download"]) assert.ok(home.includes(text), text);
});
