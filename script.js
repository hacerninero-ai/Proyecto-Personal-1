const API_KEY = "e8da8898a7d8447e9bccfdebc6ff5cd2";

const stockCache = {};

const charts = [];

const translations = {
  es: {
    title: "Impacto de Eventos Globales en Stocks",
    event911desc: "El sector aéreo y asegurador sufrió caídas, mientras defensa creció.",
    gulfWardesc: "Las petroleras se beneficiaron, aerolíneas se vieron afectadas.",
    madurodesc: "Impacto en petróleo venezolano y mercados energéticos."
  },
  en: {
    title: "Global Events Impact on Stocks",
    event911desc: "Airlines and insurance fell, defense companies rose.",
    gulfWardesc: "Oil companies benefited, airlines declined.",
    madurodesc: "Impact on Venezuelan oil and energy markets."
  }
};

document.getElementById("languageSelector").addEventListener("change", e => {
  const lang = e.target.value;
  document.getElementById("title").innerText = translations[lang].title;
  document.getElementById("event911desc").innerText = translations[lang].event911desc;
  document.getElementById("gulfWardesc").innerText = translations[lang].gulfWardesc;
  document.getElementById("madurodesc").innerText = translations[lang].madurodesc;
});

async function getStockData(symbol) {
  if (stockCache[symbol]) return stockCache[symbol];

  const url = `https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol=${symbol}&apikey=${API_KEY}`;
  const response = await fetch(url);
  const data = await response.json();

  if (!data["Time Series (Daily)"]) return null;

  const series = data["Time Series (Daily)"];
  const dates = Object.keys(series).slice(0, 10).reverse();
  const prices = dates.map(d => parseFloat(series[d]["4. close"]));

  const result = { dates, prices };
  stockCache[symbol] = result;
  return result;
}

async function createChart(canvasId, stocks) {
  const datasets = [];
  let labels = [];

  for (const stock of stocks) {
    const data = await getStockData(stock.symbol);
    if (!data) continue;

    labels = data.dates;

    datasets.push({
      label: stock.name,
      data: data.prices,
      borderWidth: 2,
      tension: 0.35,
      fill: false
    });
  }

  if (!datasets.length) return;

  const canvas = document.getElementById(canvasId);
if (!canvas) return;

  new Chart(document.getElementById(canvasId), {
    type: "line",
    data: {
      labels,
      datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true }
      }
    }
  });
}

document.addEventListener("DOMContentLoaded", async () => {

  await createChart("chart911", [
    { symbol: "AAL", name: "American Airlines" },
    { symbol: "LMT", name: "Lockheed Martin" }
  ]);

  await createChart("chartGulf", [
    { symbol: "XOM", name: "ExxonMobil" },
    { symbol: "DAL", name: "Delta Airlines" }
  ]);

  await createChart("chartMaduro", [
    { symbol: "XOM", name: "ExxonMobil" },
    { symbol: "BP", name: "BP" }
  ]);

});


