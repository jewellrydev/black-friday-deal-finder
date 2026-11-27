// Black Friday Deal Finder — page logic.
//
// Renders the deals from data.js (window.DEALS), wires the search box and
// the category / store / discount filters and the sort order, and routes
// #/deal/<id> to a detail view for one deal. Plain script, no network use:
// everything shown comes from the site's own files.

(function () {
  "use strict";

  var deals = window.DEALS || [];

  var searchInput = document.getElementById("search");
  var categorySelect = document.getElementById("filter-category");
  var storeSelect = document.getElementById("filter-store");
  var discountSelect = document.getElementById("filter-discount");
  var sortSelect = document.getElementById("sort");
  var grid = document.getElementById("deal-grid");
  var noResults = document.getElementById("no-results");
  var resultsCount = document.getElementById("results-count");
  var detailSection = document.getElementById("deal-detail");
  var clearButton = document.getElementById("clear-filters");

  function discountPct(deal) {
    return Math.round((1 - deal.price / deal.was) * 100);
  }

  function savings(deal) {
    return deal.was - deal.price;
  }

  function money(n) {
    return "$" + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function initials(name) {
    var words = name.replace(/[^A-Za-z0-9 ]/g, " ").split(/\s+/);
    var letters = "";
    for (var i = 0; i < words.length && letters.length < 2; i++) {
      if (words[i].length > 1 && /^[A-Za-z]/.test(words[i])) {
        letters += words[i].charAt(0).toUpperCase();
      }
    }
    return letters || "BF";
  }

  function signalClass(signal) {
    return "signal-" + signal.toLowerCase().replace(/\s+/g, "-");
  }

  function fillSelect(select, values) {
    values.forEach(function (value) {
      var option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });
  }

  function uniqueValues(key) {
    var seen = {};
    var out = [];
    deals.forEach(function (deal) {
      if (!seen[deal[key]]) {
        seen[deal[key]] = true;
        out.push(deal[key]);
      }
    });
    return out.sort();
  }

  function currentFilters() {
    return {
      query: searchInput.value.trim().toLowerCase(),
      category: categorySelect.value,
      store: storeSelect.value,
      minDiscount: Number(discountSelect.value) || 0,
      sort: sortSelect.value,
    };
  }

  function visibleDeals() {
    var f = currentFilters();
    var list = deals.filter(function (deal) {
      if (f.query && deal.name.toLowerCase().indexOf(f.query) === -1) return false;
      if (f.category && deal.category !== f.category) return false;
      if (f.store && deal.store !== f.store) return false;
      if (discountPct(deal) < f.minDiscount) return false;
      return true;
    });
    list.sort(function (a, b) {
      if (f.sort === "price-low") return a.price - b.price;
      if (f.sort === "price-high") return b.price - a.price;
      if (f.sort === "savings") return savings(b) - savings(a);
      return discountPct(b) - discountPct(a);
    });
    return list;
  }

  function cardHtml(deal) {
    var pct = discountPct(deal);
    return (
      '<article class="deal-card">' +
      '<div class="tile" data-category="' + deal.category + '" aria-hidden="true">' +
      initials(deal.name) + "</div>" +
      '<div class="card-top"><span class="store-name">' + deal.store + "</span>" +
      '<span class="discount-badge">-' + pct + "%</span></div>" +
      '<h3 class="deal-name"><a href="#/deal/' + deal.id + '">' + deal.name + "</a></h3>" +
      '<span class="signal-badge ' + signalClass(deal.signal) + '">' + deal.signal + "</span>" +
      '<div class="price-row"><span class="sale-price">' + money(deal.price) + "</span>" +
      '<span class="usual-price">' + money(deal.was) + "</span></div>" +
      '<p class="save-line">You save ' + money(savings(deal)) + " at " + deal.store + "</p>" +
      '<p class="checked-line">Checked ' + deal.checked + " &middot; source: " + deal.source + "</p>" +
      '<div class="card-actions">' +
      '<a class="btn btn-store" href="' + deal.url + '" target="_blank" rel="noopener">View at ' + deal.store + "</a>" +
      '<a class="btn" href="#/deal/' + deal.id + '">Why this signal?</a>' +
      "</div></article>"
    );
  }

  function renderGrid() {
    var list = visibleDeals();
    grid.innerHTML = list.map(cardHtml).join("");
    noResults.hidden = list.length !== 0;
    resultsCount.textContent =
      "Showing " + list.length + " of " + deals.length +
      " hand-checked deals — sorted by " +
      sortSelect.options[sortSelect.selectedIndex].text.toLowerCase() + ".";
  }

  function findDeal(id) {
    for (var i = 0; i < deals.length; i++) {
      if (deals[i].id === id) return deals[i];
    }
    return null;
  }

  function renderDetail(deal) {
    var pct = discountPct(deal);
    var notes = window.DEAL_NOTES || {};
    var noteHtml = notes[deal.id]
      ? '<p class="shop-note"><strong>Good to know:</strong> ' + notes[deal.id] + "</p>"
      : "";
    detailSection.innerHTML =
      '<p><a class="btn" href="#/">&larr; Back to all deals</a></p>' +
      '<div class="tile tile-detail" data-category="' + deal.category + '" aria-hidden="true">' +
      initials(deal.name) + "</div>" +
      '<p class="store-name">' + deal.store + " &middot; " + deal.category + "</p>" +
      "<h2>" + deal.name + "</h2>" +
      '<div class="price-row"><span class="sale-price">' + money(deal.price) + "</span>" +
      '<span class="usual-price">' + money(deal.was) + "</span>" +
      '<span class="discount-badge">-' + pct + "%</span></div>" +
      '<p class="save-line">You save ' + money(savings(deal)) + " against the usual price.</p>" +
      '<p><span class="signal-badge ' + signalClass(deal.signal) + '">' + deal.signal + "</span></p>" +
      '<h3>Why this signal?</h3><p class="evidence">' + deal.evidence + "</p>" +
      noteHtml +
      '<p class="checked-line">Price checked ' + deal.checked + ". Read at: " + deal.source + ".</p>" +
      '<p><a class="btn btn-store" href="' + deal.url + '" target="_blank" rel="noopener">View at ' +
      deal.store + "</a></p>";
  }

  function route() {
    var match = window.location.hash.match(/^#\/deal\/(.+)$/);
    var deal = match ? findDeal(match[1]) : null;
    if (deal) {
      renderDetail(deal);
      detailSection.hidden = false;
      grid.hidden = true;
      noResults.hidden = true;
      resultsCount.textContent = "";
      window.scrollTo(0, 0);
    } else {
      detailSection.hidden = true;
      grid.hidden = false;
      renderGrid();
    }
  }

  function onControlsChange() {
    if (!detailSection.hidden) {
      window.location.hash = "#/";
    }
    renderGrid();
  }

  fillSelect(categorySelect, uniqueValues("category"));
  fillSelect(storeSelect, uniqueValues("store"));

  // Shareable filter links: ?q=, ?category=, ?store=, ?min= and ?sort= in the
  // page address preset the controls before the first render.
  var params = new URLSearchParams(window.location.search);
  if (params.get("q")) searchInput.value = params.get("q");
  if (params.get("category")) categorySelect.value = params.get("category");
  if (params.get("store")) storeSelect.value = params.get("store");
  if (params.get("min")) discountSelect.value = params.get("min");
  if (params.get("sort")) sortSelect.value = params.get("sort");

  [searchInput, categorySelect, storeSelect, discountSelect, sortSelect].forEach(
    function (el) {
      el.addEventListener("input", onControlsChange);
      el.addEventListener("change", onControlsChange);
    }
  );

  clearButton.addEventListener("click", function () {
    searchInput.value = "";
    categorySelect.value = "";
    storeSelect.value = "";
    discountSelect.value = "0";
    renderGrid();
  });

  window.addEventListener("hashchange", route);
  route();
})();
