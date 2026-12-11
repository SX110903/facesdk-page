// La descarga y su huella deben corresponder a la misma versión aunque falle la consulta.
(function () {
  var latest = "https://api.github.com/repos/SX110903/facesdk/releases/latest";
  fetch(latest, { headers: { Accept: "application/vnd.github+json" } })
    .then(function (response) {
      return response.ok ? response.json() : Promise.reject(response.status);
    })
    .then(showRelease)
    .catch(function () {
      // El HTML ya contiene los enlaces y los datos de una versión publicada.
    });

  function showRelease(release) {
    var assets = new Map((release.assets || []).map(function (asset) {
      return [asset.name, asset];
    }));
    var downloads = Array.from(document.querySelectorAll("[data-download]"));
    var installer = assets.get("Tai-win-Setup.exe");
    var version = (release.tag_name || "").replace(/^v/, "");
    if (!installer || !version || !downloads.every(function (link) {
      var asset = assets.get(link.dataset.download);
      return asset && asset.browser_download_url;
    })) {
      return;
    }

    var notes = release.body || "";
    var hash = /([0-9a-f]{64})[ \t]+Tai-win-Setup\.exe\s*$/m.exec(notes)
      || /^sha256:([0-9a-f]{64})$/.exec(installer.digest || "");
    if (!hash) {
      return;
    }

    write("[data-version]", version);
    write("[data-fecha]", new Date(release.published_at).toLocaleDateString("es-ES", {
      day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
    }));
    write("[data-tamano]", Math.round(installer.size / 1e6) + " MB");
    write("[data-sha]", hash[1]);
    downloads.forEach(function (link) {
      link.href = assets.get(link.dataset.download).browser_download_url;
    });
    document.querySelector("[data-release-link]").href = release.html_url;

    var reportUrl = "https://www.virustotal.com/gui/file/" + hash[1];
    var hasReport = notes.includes(reportUrl);
    document.querySelector("[data-virustotal-item]").hidden = !hasReport;
    if (hasReport) {
      document.querySelector("[data-virustotal]").href = reportUrl;
    }
  }

  function write(selector, text) {
    document.querySelectorAll(selector).forEach(function (node) {
      node.textContent = text;
    });
  }
})();
