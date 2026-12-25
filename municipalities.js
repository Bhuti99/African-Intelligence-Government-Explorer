(() => {
  const root = document.getElementById("municipalityExplorer");
  const provinceGrid = document.getElementById("provinceGrid");
  if (!root || !provinceGrid) return;

  let directory = null;
  let selectedProvince = "";
  let activeType = "All";
  let searchTerm = "";

  const municipalityLogos = {
    "City of Cape Town Metropolitan Municipality": {
      image: "https://commons.wikimedia.org/wiki/Special:FilePath/Logo_of_Cape_Town,_South_Africa.svg",
      source: "https://commons.wikimedia.org/wiki/File:Logo_of_Cape_Town,_South_Africa.svg"
    },
    "Polokwane Local Municipality": {
      image: "https://commons.wikimedia.org/wiki/Special:FilePath/City_of_Polokwane_logo.png",
      source: "https://commons.wikimedia.org/wiki/File:City_of_Polokwane_logo.png"
    }
  };
  function municipalityLogo(name) {
    return municipalityLogos[name] || null;
  }

  const typeOf = name => name.includes("Metropolitan Municipality") ? "Metro" :
    name.includes("District Municipality") ? "District" : "Local";

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function render() {
    if (!directory || !selectedProvince) return;
    const names = directory.provinces[selectedProvince] || [];
    const filtered = names.filter(name =>
      (activeType === "All" || typeOf(name) === activeType) &&
      name.toLowerCase().includes(searchTerm)
    );

    root.replaceChildren();
    root.hidden = false;
    const heading = make("div", "municipality-heading");
    const breadcrumb = make("div", "explorer-breadcrumb");
    const provinceBack = make("button", "breadcrumb-back", "← All provinces");
    provinceBack.type = "button";
    provinceBack.addEventListener("click", () => {
      root.hidden = true;
      provinceGrid.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    breadcrumb.append(provinceBack, make("span", "breadcrumb-current", " / " + selectedProvince));
    heading.append(breadcrumb);
    heading.append(make("span", "detail-kicker", "LOCAL GOVERNMENT / " + selectedProvince.toUpperCase()));
    heading.append(make("h3", "", "Municipalities in " + selectedProvince));
    heading.append(make("p", "municipality-intro", "Choose a municipality to open its information card. Municipalities are grouped by their legal type."));
    root.append(heading);

    const toolbar = make("div", "municipality-toolbar");
    const search = make("input", "municipality-search");
    search.type = "search";
    search.placeholder = "Search municipalities in " + selectedProvince + "...";
    search.setAttribute("aria-label", "Search municipalities");
    search.value = searchTerm;
    search.addEventListener("input", () => { searchTerm = search.value.toLowerCase().trim(); render(); });
    toolbar.append(search);
    const count = make("span", "directory-count", filtered.length + " of " + names.length + " listed");
    toolbar.append(count);
    root.append(toolbar);

    const filters = make("div", "municipality-filters");
    ["All", "Metro", "District", "Local"].forEach(type => {
      const button = make("button", activeType === type ? "municipality-filter active" : "municipality-filter", type);
      button.type = "button";
      button.setAttribute("aria-pressed", String(activeType === type));
      button.addEventListener("click", () => { activeType = type; render(); });
      filters.append(button);
    });
    root.append(filters);

    const cards = make("div", "municipality-cards");
    filtered.forEach(name => {
      const type = typeOf(name);
      const card = make("button", "municipality-card");
      card.type = "button";
      card.append(make("span", "municipality-type", type === "Metro" ? "CATEGORY A · METRO" : type === "District" ? "CATEGORY C · DISTRICT" : "CATEGORY B · LOCAL"));
      card.append(make("strong", "", name));
      card.append(make("span", "municipality-logo-status", municipalityLogo(name) ? "Logo reference found" : "Official logo to be verified"));
      card.append(make("span", "municipality-open", "Open profile →"));
      card.addEventListener("click", () => showProfile(name, type));
      cards.append(card);
    });
    if (!filtered.length) cards.append(make("p", "source-note", "No municipalities match that search."));
    root.append(cards);
    root.append(make("p", "source-note", "Directory source: " + directory.sourceName + " · Last checked: " + directory.lastChecked + ". Names are shown as listed by the source."));
  }

  function showProfile(name, type) {
    const old = root.querySelector(".municipality-profile");
    if (old) old.remove();
    const profile = make("article", "municipality-profile");
    const breadcrumb = make("div", "explorer-breadcrumb");
    breadcrumb.append(make("span", "breadcrumb-muted", "Provinces"), make("span", "breadcrumb-separator", " / "), make("span", "breadcrumb-muted", selectedProvince), make("span", "breadcrumb-separator", " / "), make("strong", "breadcrumb-current", name));
    profile.append(breadcrumb);
    profile.append(make("span", "detail-kicker", "MUNICIPALITY PROFILE"));
    const logoInfo = municipalityLogo(name);
    const logoPanel = make("div", "municipality-brand-panel");
    if (logoInfo) {
      const logo = document.createElement("img");
      logo.src = logoInfo.image;
      logo.alt = name + " logo";
      logo.loading = "lazy";
      logoPanel.append(logo);
      const credit = make("a", "logo-credit", "Logo source and licence ↗");
      credit.href = logoInfo.source;
      credit.target = "_blank";
      credit.rel = "noopener noreferrer";
      logoPanel.append(credit);
    } else {
      const initials = make("span", "municipality-logo-placeholder", name.split(/\s+/).filter(word => !["Municipality","Metropolitan","Local","District"].includes(word)).slice(0,3).map(word => word[0]).join("").toUpperCase());
      logoPanel.append(initials);
      logoPanel.append(make("small", "logo-pending", "Official logo not yet verified"));
    }
    profile.append(logoPanel);
    profile.append(make("h3", "", name));
    const category = type === "Metro" ? "Category A — metropolitan municipality" :
      type === "District" ? "Category C — district municipality" : "Category B — local municipality";
    profile.append(make("p", "municipality-category", category));
    const description = type === "Metro"
      ? "A metropolitan municipality governs a large urban area and exercises the municipal powers assigned to it."
      : type === "District"
        ? "A district municipality coordinates district-wide planning and works with local municipalities in its area."
        : "A local municipality provides local government in its area and works with its district municipality where applicable.";
    profile.append(make("p", "", description));
    profile.append(make("p", "source-note", "Mayor, councillors, wards, service contacts, budgets and current performance will appear here as each record is verified. We will not publish guessed names or contact details."));
    const contacts = directory.municipalityContacts && directory.municipalityContacts[name];
    const contactPanel = make("div", "directory-contacts municipality-contacts");
    contactPanel.append(make("strong", "", "Official contact details"));
    if (contacts) {
      if (contacts.website) { const website = make("a", "", "🌐 Official website ↗"); website.href = contacts.website; website.target = "_blank"; website.rel = "noopener noreferrer"; contactPanel.append(website); }
      (contacts.phones || []).forEach(number => { const phone = make("a", "", "☎ " + number); phone.href = "tel:" + number.replace(/[^+0-9]/g, ""); contactPanel.append(phone); });
      (contacts.emails || []).forEach(address => { const email = make("a", "", "✉ " + address); email.href = "mailto:" + address; contactPanel.append(email); });
      const source = make("a", "", "Check source and latest details ↗"); source.href = contacts.contactSource; source.target = "_blank"; source.rel = "noopener noreferrer"; contactPanel.append(source);
    } else {
      contactPanel.append(make("small", "", "This municipality's direct phone and email have not yet been checked and published in this app."));
      const directoryLink = make("a", "", "Find its official contact record ↗");
      directoryLink.href = directory.contactDirectoryUrl || directory.source;
      directoryLink.target = "_blank";
      directoryLink.rel = "noopener noreferrer";
      contactPanel.append(directoryLink);
    }
    profile.append(contactPanel);
    const close = make("button", "profile-close", "← Back to municipalities");
    close.type = "button";
    close.addEventListener("click", () => {
      profile.remove();
      root.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    profile.append(close);
    root.append(profile);
    profile.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  provinceGrid.addEventListener("click", event => {
    const button = event.target.closest(".province-button");
    if (!button) return;
    selectedProvince = button.childNodes.length > 1 ? button.childNodes[1].textContent.trim() : button.textContent.trim();
    activeType = "All";
    searchTerm = "";
    if (directory) render();
  });

  fetch("./data/municipalities.json")
    .then(response => { if (!response.ok) throw new Error("Municipality directory unavailable"); return response.json(); })
    .then(data => {
      directory = data;
      root.hidden = true;
      if (selectedProvince) render();
    })
    .catch(() => {
      root.hidden = false;
      root.replaceChildren(make("p", "source-note", "The municipality directory could not load. Please try again when you are online."));
    });
})();