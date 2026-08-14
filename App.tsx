import React, { useEffect, useState } from "react";
import "./styles.css";

type MarketplaceKey =
  | "ml_classic"
  | "ml_premium"
  | "shopee"
  | "amazon"
  | "americanas"
  | "other";

interface Marketplace {
  key: MarketplaceKey;
  label: string;
  defaultFee: number;
}

const MARKETPLACES: Marketplace[] = [
  { key: "ml_classic", label: "Mercado Livre Clássico", defaultFee: 16 },
  { key: "ml_premium", label: "Mercado Livre Premium", defaultFee: 12 },
  { key: "shopee", label: "Shopee", defaultFee: 15 },
  { key: "amazon", label: "Amazon", defaultFee: 15 },
  { key: "americanas", label: "Americanas", defaultFee: 16 },
  { key: "other", label: "Outro", defaultFee: 10 },
];

interface Results {
  productCost: number;
  shippingCost: number;
  marketplaceFeePercent: number;
  marketplaceFeeValue: number;
  taxPercent: number;
  taxValue: number;
  profitMarginPercent: number;
  profitMarginValue: number;
  finalSalePrice: number;
  netProfit?: number;
  profitMarginActualPercent?: number;
  totalCosts?: number;
  profitOverCost?: number;
}

const toDecimal = (percent: number) => percent / 100;

const parseNumber = (value: string) => {
  const normalized = value.trim().replace(/\./g, "").replace(",", ".");
  const number = Number(normalized);
  return Number.isFinite(number) && number >= 0 ? number : 0;
};

const money = (value: number) =>
  value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

const App: React.FC = () => {
  const [selectedMarketplace, setSelectedMarketplace] =
    useState<Marketplace>(MARKETPLACES[0]);

  const [marketplaceFeePercent, setMarketplaceFeePercent] = useState(
    MARKETPLACES[0].defaultFee
  );
  const [productCost, setProductCost] = useState("");
  const [shippingCost, setShippingCost] = useState("");
  const [taxPercent, setTaxPercent] = useState(0);
  const [profitMarginPercent, setProfitMarginPercent] = useState(20);
  const [salePriceInput, setSalePriceInput] = useState("");
  const [inverseMode, setInverseMode] = useState(false);
  const [results, setResults] = useState<Results | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setMarketplaceFeePercent(selectedMarketplace.defaultFee);
  }, [selectedMarketplace]);

  const calculatePrice = () => {
    setError("");

    const product = parseNumber(productCost);
    const shipping = parseNumber(shippingCost);
    const marketplace = Math.max(0, marketplaceFeePercent);
    const tax = Math.max(0, taxPercent);
    const profit = Math.max(0, profitMarginPercent);

    const denominator =
      1 - toDecimal(marketplace) - toDecimal(tax) - toDecimal(profit);

    if (denominator <= 0) {
      setResults(null);
      setError(
        "A soma das taxas e da margem de lucro deve ser menor que 100%."
      );
      return;
    }

    const finalSalePrice = (product + shipping) / denominator;
    const marketplaceFeeValue = finalSalePrice * toDecimal(marketplace);
    const taxValue = finalSalePrice * toDecimal(tax);
    const profitValue = finalSalePrice * toDecimal(profit);

    setResults({
      productCost: product,
      shippingCost: shipping,
      marketplaceFeePercent: marketplace,
      marketplaceFeeValue,
      taxPercent: tax,
      taxValue,
      profitMarginPercent: profit,
      profitMarginValue: profitValue,
      finalSalePrice,
    });
  };

  const calculateInverse = () => {
    setError("");

    const salePrice = parseNumber(salePriceInput);
    const product = parseNumber(productCost);
    const shipping = parseNumber(shippingCost);
    const marketplace = Math.max(0, marketplaceFeePercent);
    const tax = Math.max(0, taxPercent);

    if (salePrice <= 0) {
      setResults(null);
      setError("Informe um preço de venda maior que zero.");
      return;
    }

    const marketplaceFeeValue = salePrice * toDecimal(marketplace);
    const taxValue = salePrice * toDecimal(tax);
    const totalCosts = product + shipping + marketplaceFeeValue + taxValue;
    const netProfit = salePrice - totalCosts;
    const actualMargin =
      salePrice > 0 ? (netProfit / salePrice) * 100 : 0;
    const profitOverCost =
      totalCosts > 0 ? (netProfit / totalCosts) * 100 : 0;

    setResults({
      productCost: product,
      shippingCost: shipping,
      marketplaceFeePercent: marketplace,
      marketplaceFeeValue,
      taxPercent: tax,
      taxValue,
      profitMarginPercent: actualMargin,
      profitMarginValue: netProfit,
      finalSalePrice: salePrice,
      netProfit,
      profitMarginActualPercent: actualMargin,
      totalCosts,
      profitOverCost,
    });
  };

  const calculate = () => {
    if (inverseMode) calculateInverse();
    else calculatePrice();
  };

  const composition = results
    ? [
        { label: "Produto", value: results.productCost },
        { label: "Frete", value: results.shippingCost },
        {
          label: "Taxas",
          value: results.marketplaceFeeValue + results.taxValue,
        },
        {
          label: "Lucro",
          value: Math.max(0, results.profitMarginValue),
        },
      ]
    : [];

  const compositionTotal = composition.reduce(
    (sum, item) => sum + item.value,
    0
  );

  return (
    <main className="page">
      <div className="container">
        <header className="hero">
          <div className="badge">PRECIFICAÇÃO INTELIGENTE</div>
          <h1>Calculadora de Preço</h1>
          <p>
            Descubra o preço ideal do seu produto considerando custos, frete,
            impostos, taxas do marketplace e lucro.
          </p>
        </header>

        <section className="card">
          <div className="section-title">
            <span>1</span>
            <div>
              <h2>Marketplace</h2>
              <p>Escolha a plataforma onde você vai vender.</p>
            </div>
          </div>

          <label>Marketplace</label>
          <select
            value={selectedMarketplace.key}
            onChange={(event) => {
              const marketplace = MARKETPLACES.find(
                (item) => item.key === event.target.value
              );
              if (marketplace) setSelectedMarketplace(marketplace);
            }}
          >
            {MARKETPLACES.map((marketplace) => (
              <option key={marketplace.key} value={marketplace.key}>
                {marketplace.label}
              </option>
            ))}
          </select>

          <div className="field-row">
            <div>
              <label>Taxa do marketplace (%)</label>
              <div className="input-suffix">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={marketplaceFeePercent}
                  onChange={(event) =>
                    setMarketplaceFeePercent(
                      Math.max(0, Number(event.target.value) || 0)
                    )
                  }
                />
                <span>%</span>
              </div>
            </div>
          </div>
        </section>

        <section className="card">
          <div className="section-title">
            <span>2</span>
            <div>
              <h2>{inverseMode ? "Dados da venda" : "Custos do produto"}</h2>
              <p>
                {inverseMode
                  ? "Informe o preço atual para descobrir seu lucro."
                  : "Informe quanto você vai gastar para vender o produto."}
              </p>
            </div>
          </div>

          {inverseMode && (
            <div className="field">
              <label>Preço de venda (R$)</label>
              <input
                className="large-input"
                inputMode="decimal"
                placeholder="Ex.: 199,90"
                value={salePriceInput}
                onChange={(event) => setSalePriceInput(event.target.value)}
              />
            </div>
          )}

          <div className="field-row">
            <div className="field">
              <label>Custo do produto (R$)</label>
              <input
                inputMode="decimal"
                placeholder="Ex.: 100,00"
                value={productCost}
                onChange={(event) => setProductCost(event.target.value)}
              />
            </div>

            <div className="field">
              <label>Custo do frete (R$)</label>
              <input
                inputMode="decimal"
                placeholder="Ex.: 20,00"
                value={shippingCost}
                onChange={(event) => setShippingCost(event.target.value)}
              />
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Imposto (%)</label>
              <div className="input-suffix">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={taxPercent}
                  onChange={(event) =>
                    setTaxPercent(Math.max(0, Number(event.target.value) || 0))
                  }
                />
                <span>%</span>
              </div>
            </div>

            {!inverseMode && (
              <div className="field">
                <label>Margem de lucro desejada (%)</label>
                <div className="input-suffix">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={profitMarginPercent}
                    onChange={(event) =>
                      setProfitMarginPercent(
                        Math.max(0, Number(event.target.value) || 0)
                      )
                    }
                  />
                  <span>%</span>
                </div>
              </div>
            )}
          </div>

          {error && <div className="error">{error}</div>}

          <button className="calculate-button" onClick={calculate}>
            {inverseMode ? "Calcular meu lucro" : "Calcular preço"}
          </button>

          <button
            className="mode-button"
            onClick={() => {
              setInverseMode((current) => !current);
              setResults(null);
              setError("");
            }}
          >
            {inverseMode
              ? "← Voltar para calcular preço"
              : "Já tenho um preço → calcular lucro"}
          </button>
        </section>

        {results && (
          <section className="results-card">
            <div className="results-header">
              <div>
                <div className="badge">RESULTADO</div>
                <h2>{inverseMode ? "Análise da venda" : "Preço recomendado"}</h2>
              </div>
              <div className="final-price">{money(results.finalSalePrice)}</div>
            </div>

            <div className="result-grid">
              <div className="result-item">
                <span>Custo do produto</span>
                <strong>{money(results.productCost)}</strong>
              </div>
              <div className="result-item">
                <span>Custo do envio</span>
                <strong>{money(results.shippingCost)}</strong>
              </div>
              <div className="result-item">
                <span>Taxa do marketplace</span>
                <strong>
                  {results.marketplaceFeePercent.toFixed(2)}% ·{" "}
                  {money(results.marketplaceFeeValue)}
                </strong>
              </div>
              <div className="result-item">
                <span>Imposto</span>
                <strong>
                  {results.taxPercent.toFixed(2)}% · {money(results.taxValue)}
                </strong>
              </div>

              {inverseMode ? (
                <>
                  <div className="result-item highlight">
                    <span>Lucro líquido</span>
                    <strong>{money(results.netProfit ?? 0)}</strong>
                  </div>
                  <div className="result-item highlight">
                    <span>Margem de lucro</span>
                    <strong>
                      {(results.profitMarginActualPercent ?? 0).toFixed(2)}%
                    </strong>
                  </div>
                  <div className="result-item">
                    <span>Total de custos</span>
                    <strong>{money(results.totalCosts ?? 0)}</strong>
                  </div>
                  <div className="result-item">
                    <span>Lucro sobre o custo</span>
                    <strong>{(results.profitOverCost ?? 0).toFixed(2)}%</strong>
                  </div>
                </>
              ) : (
                <div className="result-item highlight">
                  <span>Lucro desejado</span>
                  <strong>
                    {results.profitMarginPercent.toFixed(2)}% ·{" "}
                    {money(results.profitMarginValue)}
                  </strong>
                </div>
              )}
            </div>

            <div className="composition">
              <h3>Composição do preço</h3>
              <div className="bar">
                {composition.map((item, index) => {
                  const width =
                    compositionTotal > 0
                      ? (item.value / compositionTotal) * 100
                      : 0;
                  return (
                    <div
                      key={item.label}
                      className={`bar-segment segment-${index}`}
                      style={{ width: `${width}%` }}
                      title={`${item.label}: ${money(item.value)}`}
                    />
                  );
                })}
              </div>

              <div className="legend">
                {composition.map((item, index) => (
                  <div key={item.label}>
                    <span className={`dot segment-${index}`} />
                    <span>{item.label}</span>
                    <strong>{money(item.value)}</strong>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        <footer>
          <span>Calculadora de Preço para Marketplaces</span>
          <span>Valores em Real (BRL)</span>
        </footer>
      </div>
    </main>
  );
};

export default App;
