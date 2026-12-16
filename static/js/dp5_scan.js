(() => {
  document.querySelectorAll("form[data-dp5-scan]").forEach((form) => {
    const button = form.querySelector("[data-dp5-scan-button]");
    const scanData = form.querySelector('input[name="scan_json"]');
    const status = form.querySelector("[data-dp5-scan-status]");
    const scannerUrl = form.dataset.dp5Url;
    const containerUid = form.dataset.dp5ContainerUid;

    if (!button || !scanData || !status || !scannerUrl || !containerUid) {
      if (status) status.textContent = "Scanner configuration is incomplete.";
      return;
    }

    button.addEventListener("click", async () => {
      button.disabled = true;
      status.textContent = "Scanning…";

      try {
        const url = `${scannerUrl.replace(/\/+$/, "")}/dp5/remote/v1/scan?container_uid=${encodeURIComponent(containerUid)}`;
        const response = await fetch(url, {
          method: "POST",
          signal: AbortSignal.timeout(30000),
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.userFriendlyMessage || data.message || `Scan failed (HTTP ${response.status})`);
        }

        for (const key of ["rawImage", "annotatedImage", "linearReaderImage", "demoImage"]) {
          delete data[key];
        }

        scanData.value = JSON.stringify(data);
        form.submit();
      } catch (error) {
        status.textContent = error.name === "TypeError"
          ? "Could not reach the scanner on this PC. Is DP5 running?"
          : error.message;
        button.disabled = false;
      }
    });
  });
})();
