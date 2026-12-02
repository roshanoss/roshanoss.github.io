document.querySelectorAll(".source-tree").forEach(explorer => {
  const { repo, revision } = explorer.dataset;
  const viewport = explorer.querySelector(".tree-viewport");
  const status = viewport.querySelector("[role=status]");
  const github = "https://github.com/" + repo;

  function render(nodes) {
    const list = document.createElement("ul");
    const entries = [...nodes.values()].sort((a, b) =>
      Number(Boolean(b.children)) - Number(Boolean(a.children)) || a.name.localeCompare(b.name)
    );
    for (const entry of entries) {
      const row = document.createElement("li");
      if (entry.children) {
        const folder = document.createElement("details");
        const label = document.createElement("summary");
        label.textContent = entry.name + "/";
        folder.append(label);
        folder.addEventListener("toggle", () => {
          if (folder.open && !folder.querySelector("ul")) folder.append(render(entry.children));
        });
        row.append(folder);
      } else {
        const link = document.createElement("a");
        const path = entry.path.split("/").map(encodeURIComponent).join("/");
        link.href = github + (entry.type === "commit" ? "/tree/" : "/blob/") + revision + "/" + path;
        link.textContent = entry.name;
        row.append(link);
      }
      list.append(row);
    }
    return list;
  }

  let requested = false;
  explorer.addEventListener("toggle", async () => {
    if (!explorer.open || requested) return;
    requested = true;
    status.textContent = "Loading repository files…";
    try {
      const response = await fetch("https://api.github.com/repos/" + repo + "/git/trees/" + revision + "?recursive=1");
      if (!response.ok) throw new Error("GitHub tree unavailable");
      const { tree, truncated } = await response.json();
      if (!Array.isArray(tree) || truncated) throw new Error("Incomplete tree");
      const root = new Map();
      for (const entry of tree) {
        const parts = entry.path.split("/");
        let level = root;
        parts.forEach((name, index) => {
          const directory = index < parts.length - 1 || entry.type === "tree";
          if (!level.has(name)) level.set(name, directory ? { name, children: new Map() } : { name, path: entry.path, type: entry.type });
          if (directory) level = level.get(name).children;
        });
      }
      viewport.replaceChildren(render(root));
    } catch {
      status.textContent = "The embedded tree is unavailable. Open the revision on GitHub to browse all files.";
    }
  });
});
