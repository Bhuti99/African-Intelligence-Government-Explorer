let provinces=["Eastern Cape","Free State","Gauteng","KwaZulu-Natal","Limpopo","Mpumalanga","Northern Cape","North West","Western Cape"];
const provinceGrid=document.getElementById("provinceGrid");
const provinceDetail=document.getElementById("provinceDetail");
const provinceIdentityGrid=document.getElementById("provinceIdentityGrid");
function renderProvinceExplorer(records,metadata){
  provinces=records.map(item=>item.name);
  provinceGrid.replaceChildren();
  if(provinceIdentityGrid){
    provinceIdentityGrid.replaceChildren();
    const identityHeading=document.createElement("div");
    identityHeading.className="identity-directory-heading";
    identityHeading.innerHTML="<span class=\"detail-kicker\">PROVINCIAL SYMBOLS</span><h3>Meet the nine provinces</h3><p>Each province has its own identity and coat of arms. Open the official source to see the authentic emblem.</p>";
    provinceIdentityGrid.appendChild(identityHeading);
    const identityCards=document.createElement("div");
    identityCards.className="identity-card-grid";
    records.forEach((item)=>{
      const card=document.createElement("article");
      card.className="identity-card";
      const crest=document.createElement("div");
      crest.className="identity-crest-placeholder";
      crest.setAttribute("aria-label","Official coat of arms source link, emblem image not yet embedded");
      crest.textContent=item.name.split(/\s+/).map(word=>word[0]).join("").slice(0,3).toUpperCase();
      const name=document.createElement("strong");
      name.textContent=item.name;
      const note=document.createElement("small");
      note.textContent="Provincial coat of arms";
      const link=document.createElement("a");
      link.href=item.coatArmsSource || "https://www.nationalarchives.gov.za/provincial-coats-arms";
      link.target="_blank";
      link.rel="noopener noreferrer";
      link.textContent="View official emblem ↗";
      card.append(crest,name,note,link);
      identityCards.appendChild(card);
    });
    provinceIdentityGrid.appendChild(identityCards);
    const sourceNote=document.createElement("p");
    sourceNote.className="source-note";
    sourceNote.textContent="Official reference gallery: National Archives and Records Service of South Africa. These initials are navigation markers, not government logos.";
    provinceIdentityGrid.appendChild(sourceNote);
  }
  records.forEach((province,index)=>{
    const button=document.createElement("button");
    button.type="button";
    button.className="province-button";
    const crest=document.createElement("span");
    crest.className="province-marker";
    crest.setAttribute("aria-hidden","true");
    crest.textContent=province.name.split(/\s+/).map(word=>word[0]).join("").slice(0,3).toUpperCase();
    const details=document.createElement("span");
    details.className="province-button-name";
    const name=document.createElement("strong");
    name.textContent=province.name;
    const sub=document.createElement("small");
    sub.textContent="Provincial government";
    details.append(name,sub);
    const arrow=document.createElement("span");
    arrow.className="province-arrow";
    arrow.textContent="↗";
    button.append(crest,details,arrow);
    button.addEventListener("click",()=>{
      document.querySelectorAll(".province-button").forEach(item=>item.classList.remove("active"));
      button.classList.add("active");
      provinceDetail.replaceChildren();
      const label=document.createElement("span");
      label.className="detail-kicker";
      label.textContent="PROVINCIAL GOVERNMENT PROFILE";
      const title=document.createElement("h3");
      title.textContent=province.name;
      const description=document.createElement("p");
      description.textContent="South Africa’s provincial sphere has its own Legislature, Premier and Executive Council. Use the official provincial portal for current government information. This explorer does not yet publish unverified office-holder names or contact details.";
      provinceDetail.append(label,title,description);
      const responsibilitiesTitle=document.createElement("h4");
      responsibilitiesTitle.className="province-responsibilities-title";
      responsibilitiesTitle.textContent="Examples of provincial responsibilities";
      const responsibilities=document.createElement("ul");
      responsibilities.className="province-responsibilities";
      ["Education","Health services","Human settlements","Agriculture","Environment and nature conservation","Public transport and provincial roads","Tourism and regional development","Social development"].forEach(item=>{
        const entry=document.createElement("li");
        entry.textContent=item;
        responsibilities.appendChild(entry);
      });
      provinceDetail.append(responsibilitiesTitle,responsibilities);
      const emblemLink=document.createElement("a");
      emblemLink.className="inline-link";
      emblemLink.href=province.coatArmsSource || "https://www.nationalarchives.gov.za/provincial-coats-arms";
      emblemLink.target="_blank";
      emblemLink.rel="noopener noreferrer";
      emblemLink.textContent="View official provincial coat of arms ↗";
      provinceDetail.appendChild(emblemLink);
      const links=document.createElement("div");
      links.className="province-profile-links";
      const portal=document.createElement("a");
      portal.className="inline-link";
      portal.href=province.website;
      portal.target="_blank";
      portal.rel="noopener noreferrer";
      portal.textContent="Official provincial government website ↗";
      links.appendChild(portal);
      if(province.legislature){
        const legislature=document.createElement("a");
        legislature.className="inline-link";
        legislature.href=province.legislature;
        legislature.target="_blank";
        legislature.rel="noopener noreferrer";
        legislature.textContent="Provincial Legislature ↗";
        links.appendChild(legislature);
      }
      provinceDetail.appendChild(links);
      const contacts=document.createElement("div");contacts.className="directory-contacts province-contacts";
      contacts.appendChild(document.createElement("strong")).textContent="Government contact";
      if(province.phones&&province.phones.length)province.phones.forEach(number=>{const row=document.createElement("a");row.href="tel:"+number.replace(/[^+0-9]/g,"");row.textContent="☎ "+number;contacts.appendChild(row);});
      if(province.emails&&province.emails.length)province.emails.forEach(address=>{const row=document.createElement("a");row.href="mailto:"+address;row.textContent="✉ "+address;contacts.appendChild(row);});
      if(!province.phones&&!province.emails){const note=document.createElement("small");note.textContent="Direct phone and email are not listed in this profile.";contacts.appendChild(note);}
      const contactLink=document.createElement("a");contactLink.href=province.contactSource||province.contactDirectoryUrl||"https://www.gov.za/about-government/contact-directory/provincial-local-government";contactLink.target="_blank";contactLink.rel="noopener noreferrer";contactLink.textContent="Official provincial contact record ↗";contacts.appendChild(contactLink);
      provinceDetail.appendChild(contacts);
      const source=document.createElement("p");
      source.className="source-note";
      source.textContent="Directory source: "+metadata.sourceName+" · Last checked: "+metadata.lastChecked;
      provinceDetail.appendChild(source);
    });
    provinceGrid.appendChild(button);
  });
}
fetch("./data/provinces.json")
  .then(response=>{if(!response.ok)throw new Error("Could not load province directory");return response.json();})
  .then(data=>renderProvinceExplorer(data.provinces,data))
  .catch(error=>{
    console.warn("Using basic province list:",error);
    renderProvinceExplorer(provinces.map(name=>({name,website:"https://www.gov.za/links/provincial-government",legislature:null})),{
      sourceName:"South African Government provincial directory",lastChecked:"Please check the source page"
    });
  });
const services=[
["Identity documents","Smart ID, birth certificates and civic registration","Home Affairs","https://www.dha.gov.za/"],
["Passports","Passport applications and travel documents","Home Affairs","https://www.dha.gov.za/"],
["Social grants","Grant information and application routes","SASSA","https://www.sassa.gov.za/"],
["Healthcare","Public health services and facilities","Health","https://www.health.gov.za/"],
["Education","Schools, learning and education support","Education","https://www.education.gov.za/"],
["Housing","Housing programmes and application information","Human Settlements","https://www.dhs.gov.za/"],
["Jobs & skills","Public employment and skills programmes","Employment","https://www.labour.gov.za/"],
["Business support","Business registration and public support","CIPC","https://www.cipc.co.za/"],
["Police & safety","Find policing information and official safety resources","SAPS","https://www.saps.gov.za/"],
["Tax","Tax registration, filing and payments","SARS","https://www.sars.gov.za/"],
["Transport","National transport policy and public transport information","Transport","https://www.transport.gov.za/"],
["Water & sanitation","Water services and sanitation information","Water and Sanitation","https://www.dws.gov.za/"]
];
const serviceGrid=document.getElementById("serviceGrid"),serviceDetail=document.getElementById("serviceDetail");
services.forEach(item=>{const button=document.createElement("button");button.type="button";button.className="service-button";const title=document.createElement("strong");title.textContent=item[0];const description=document.createElement("small");description.textContent=item[1];button.append(title,description);button.addEventListener("click",()=>{document.querySelectorAll(".service-button").forEach(el=>el.classList.remove("active"));button.classList.add("active");serviceDetail.replaceChildren();const label=document.createElement("span");label.className="detail-kicker";label.textContent="SERVICE GUIDE / "+item[2].toUpperCase();const heading=document.createElement("h3");heading.textContent=item[0];const paragraph=document.createElement("p");paragraph.textContent=item[1]+". Check the responsible institution’s official website for current requirements, fees, appointments and application steps. This guide does not yet store live application data.";const link=document.createElement("a");link.className="inline-link";link.href=item[3];link.target="_blank";link.rel="noopener";link.textContent="Visit "+item[2]+" official website ↗";serviceDetail.append(label,heading,paragraph,link);});serviceGrid.appendChild(button);});
const searchItems=[
["National government","Presidency, Cabinet, national departments and Parliament","national"],
["Provincial government","Explore South Africa’s nine provinces","provincial"],
["Local government","Municipalities and community services","local"],
["Identity documents","Smart ID and birth certificates","services"],
["Passports","Passport applications","services"],
["Social grants","SASSA grants and support","services"],
["Healthcare","Public health services","services"],
["Education","Schools and education support","services"],
["Public Protector","Independent oversight and complaints","accountability"]
];
// Expand the search index with every visible province and citizen-service category.
provinces.forEach(name => searchItems.push([name, "Provincial government in " + name, "provincial"]));
services.forEach(item => searchItems.push([item[0], item[1] + " · Responsible institution: " + item[2], "services"]));
searchItems.push(
  ["Municipalities", "Metropolitan, district and local municipalities", "local"],
  ["Chapter 9 institutions", "Independent constitutional institutions that support democracy", "accountability"],
  ["South African Human Rights Commission", "Human rights complaints and oversight", "accountability"],
  ["Corruption complaints", "Find public accountability and oversight channels", "accountability"]
);
const search=document.getElementById("globalSearch"),results=document.getElementById("searchResults");
search.addEventListener("input",()=>{const query=search.value.trim().toLowerCase();results.replaceChildren();if(!query){results.hidden=true;return;}const matches=searchItems.filter(item=>(item[0]+" "+item[1]).toLowerCase().includes(query));if(matches.length===0){const empty=document.createElement("p");empty.className="source-note";empty.textContent="No match yet. Try a broader search term.";results.appendChild(empty);}matches.forEach(item=>{const link=document.createElement("a");link.href="#"+item[2];const title=document.createElement("strong");title.textContent=item[0];const detail=document.createElement("small");detail.textContent=item[1];link.append(title,detail);link.addEventListener("click",()=>{results.hidden=true;search.value="";});results.appendChild(link);});results.hidden=false;});


// Load the national directory from a separately sourced data file.
const departmentGrid=document.getElementById("departmentGrid");
const departmentSearch=document.getElementById("departmentSearch");
const departmentCount=document.getElementById("departmentCount");
let nationalOrganisations=[];
function renderDepartments(query=""){
  const term=query.trim().toLowerCase();
  const matches=nationalOrganisations.filter(item=>(item.name+" "+item.responsibility).toLowerCase().includes(term));
  departmentGrid.replaceChildren();
  departmentCount.textContent=matches.length+" of "+nationalOrganisations.length+" organisations";
  if(!matches.length){const empty=document.createElement("p");empty.className="directory-empty";empty.textContent="No match found. Try another word, such as health, tax, police or education.";departmentGrid.appendChild(empty);return;}
  matches.forEach(item=>{
    const card=document.createElement("article");card.className="department-card";
    const symbol=document.createElement("span");symbol.className="department-symbol";symbol.textContent="◈";
    const title=document.createElement("h3");title.textContent=item.name;
    const description=document.createElement("p");description.textContent=item.responsibility;
    const link=document.createElement("a");link.href=item.website;link.target="_blank";link.rel="noopener noreferrer";link.textContent="Official website ↗";
    card.append(symbol,title,description,link);
    const contacts=document.createElement("div");contacts.className="directory-contacts";
    const contactHeading=document.createElement("strong");contactHeading.textContent="Contact";
    contacts.appendChild(contactHeading);
    if(item.phones&&item.phones.length){item.phones.forEach(number=>{const row=document.createElement("a");row.href="tel:"+number.replace(/[^+0-9]/g,"");row.textContent="☎ "+number;contacts.appendChild(row);});}
    if(item.emails&&item.emails.length){item.emails.forEach(address=>{const row=document.createElement("a");row.href="mailto:"+address;row.textContent="✉ "+address;contacts.appendChild(row);});}
    if(!item.phones&&!item.emails){const note=document.createElement("small");note.textContent="Direct phone or email not listed here.";contacts.appendChild(note);}
    const source=document.createElement("a");source.href=item.contactSource||item.contactDirectoryUrl||"https://www.gov.za/about-government/contact-directory";source.target="_blank";source.rel="noopener noreferrer";source.textContent="Official contact record ↗";contacts.appendChild(source);
    card.appendChild(contacts);departmentGrid.appendChild(card);
  });
}
fetch("./data/departments.json")
  .then(response=>{if(!response.ok)throw new Error("National directory unavailable");return response.json();})
  .then(data=>{
    nationalOrganisations=data.organisations||[];
    renderDepartments(departmentSearch.value);
    const source=document.getElementById("departmentSource");
    source.textContent="Source: "+data.sourceName+" · Last checked: "+data.lastChecked+" · "+data.note;
    nationalOrganisations.forEach(item=>searchItems.push([item.name,item.responsibility+" Official website: "+item.website,"departments"]));
    if(search.value.trim())search.dispatchEvent(new Event("input"));
  })
  .catch(error=>{
    console.warn("National directory could not be loaded:",error);
    departmentCount.textContent="Directory unavailable";
    const message=document.createElement("p");message.className="directory-empty";message.textContent="The directory could not load. Please check your internet connection or visit the official national government directory.";departmentGrid.replaceChildren(message);
  });
departmentSearch.addEventListener("input",()=>renderDepartments(departmentSearch.value));

const menuToggle=document.getElementById("menuToggle"),mainNav=document.getElementById("mainNav");
menuToggle.addEventListener("click",()=>{const isOpen=mainNav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",String(isOpen));});
mainNav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{mainNav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");}));
document.addEventListener("keydown",event=>{if(event.key==="/"&&document.activeElement!==search&&document.activeElement.tagName!=="INPUT"&&document.activeElement.tagName!=="TEXTAREA"){event.preventDefault();search.focus();}});


// Register the offline app shell when served over HTTPS (including GitHub Pages).
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(error => {
      console.warn("Offline support could not be enabled:", error);
    });
  });
}


// Screen navigation: keep the information, show only the section the visitor chose.
const screenLinks=document.querySelectorAll("[data-screen-link]");
const screenSections=document.querySelectorAll("[data-screen]");
function showScreen(name){
  const valid=["home","national","provinces","local","services","accountability","about"];
  const screen=valid.includes(name)?name:"home";
  screenSections.forEach(section=>{section.hidden=section.dataset.screen!==screen;});
  screenLinks.forEach(button=>{
    if(button.dataset.screenLink===screen)button.setAttribute("aria-current","page");
    else button.removeAttribute("aria-current");
  });
  document.body.dataset.currentScreen=screen;
  mainNav.classList.remove("open");
  menuToggle.setAttribute("aria-expanded","false");
  window.scrollTo({top:0,behavior:"auto"});
}
screenLinks.forEach(button=>button.addEventListener("click",()=>showScreen(button.dataset.screenLink)));
document.addEventListener("click",event=>{
  const link=event.target.closest('a[href^="#"]');
  if(!link)return;
  const id=link.getAttribute("href").slice(1);
  if(!id){event.preventDefault();showScreen("home");return;}
  const target=document.getElementById(id);
  if(target&&target.dataset.screen){event.preventDefault();showScreen(target.dataset.screen);}
});
showScreen("home");
