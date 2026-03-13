import React, { useState } from 'react';
import { ArrowLeft, DollarSign, Globe, Info } from 'lucide-react';

interface FeeStandardsPageProps {
  onBack: () => void;
}

export default function FeeStandardsPage({ onBack }: FeeStandardsPageProps) {
  const [activeTab, setActiveTab] = useState('US');

  const tabs = [
    { id: 'US', name: '美国 (US)', color: 'blue' },
    { id: 'EU', name: '欧洲 (EU)', color: 'emerald' },
    { id: 'CA', name: '加拿大 (CA)', color: 'red' },
    { id: 'AU', name: '澳大利亚 (AU)', color: 'yellow' },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans">
      <header className="bg-white/80 border-b border-black/5 sticky top-0 z-40 backdrop-blur-md px-8 h-16 flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 text-gray-400 hover:text-emerald-600 transition-colors rounded-xl hover:bg-emerald-50"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex items-center gap-2">
          <DollarSign size={20} className="text-emerald-600" />
          <h1 className="font-bold text-lg tracking-tight">FBA 费率标准库 (2026)</h1>
        </div>
      </header>

      <main className="p-8 max-w-5xl mx-auto space-y-8">
        {/* Tab Navigation */}
        <div className="flex gap-2 p-1 bg-gray-100 rounded-2xl w-fit">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all ${
                activeTab === tab.id 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
              }`}
            >
              {tab.name}
            </button>
          ))}
        </div>

        {/* Content based on active tab */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-black/5">
          {activeTab === 'US' && <USFeeTable />}
          {activeTab === 'EU' && <EUFeeTable />}
          {activeTab === 'CA' && <CAFeeTable />}
          {activeTab === 'AU' && <AUFeeTable />}
        </div>
      </main>
    </div>
  );
}

function USFeeTable() {
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
          <Globe size={20} />
        </div>
        <h2 className="text-2xl font-bold">美国 (US) FBA 配送费率</h2>
      </div>

      <div className="bg-blue-50/50 p-4 rounded-2xl flex gap-3 text-sm text-blue-800">
        <Info size={18} className="shrink-0 mt-0.5" />
        <p>
          <strong>注意：</strong> 此表展示的是 <strong>非低价商品 (≥ $10)</strong> 的常规/旺季费率基准。低价商品 (&lt; $10) 享有更低的配送费率。超大件商品会根据重量阶梯收取额外的每磅附加费。
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-lg text-gray-900">标准尺寸 (Standard Size)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 rounded-l-xl font-semibold">尺寸分段</th>
                <th className="px-4 py-3 font-semibold">发货重量</th>
                <th className="px-4 py-3 font-semibold">基础费率 (非旺季)</th>
                <th className="px-4 py-3 rounded-r-xl font-semibold">基础费率 (旺季)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="px-4 py-3 font-medium" rowSpan={4}>小号标准 (Small Standard)</td>
                <td className="px-4 py-3">≤ 4 oz</td>
                <td className="px-4 py-3">$3.58 - $3.68</td>
                <td className="px-4 py-3">$3.63 - $3.76</td>
              </tr>
              <tr>
                <td className="px-4 py-3">4 oz - 8 oz</td>
                <td className="px-4 py-3">$3.71 - $3.80</td>
                <td className="px-4 py-3">$3.82 - $3.90</td>
              </tr>
              <tr>
                <td className="px-4 py-3">8 oz - 12 oz</td>
                <td className="px-4 py-3">$3.94 - $4.04</td>
                <td className="px-4 py-3">$4.04 - $4.19</td>
              </tr>
              <tr>
                <td className="px-4 py-3">12 oz - 16 oz</td>
                <td className="px-4 py-3">$4.17 - $4.22</td>
                <td className="px-4 py-3">$4.30 - $4.37</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium border-t" rowSpan={5}>大号标准 (Large Standard)</td>
                <td className="px-4 py-3 border-t">≤ 4 oz</td>
                <td className="px-4 py-3 border-t">$3.99</td>
                <td className="px-4 py-3 border-t">$4.23</td>
              </tr>
              <tr>
                <td className="px-4 py-3">4 oz - 8 oz</td>
                <td className="px-4 py-3">$4.21</td>
                <td className="px-4 py-3">$4.47</td>
              </tr>
              <tr>
                <td className="px-4 py-3">8 oz - 12 oz</td>
                <td className="px-4 py-3">$4.46</td>
                <td className="px-4 py-3">$4.74</td>
              </tr>
              <tr>
                <td className="px-4 py-3">12 oz - 16 oz</td>
                <td className="px-4 py-3">$4.86</td>
                <td className="px-4 py-3">$5.15</td>
              </tr>
              <tr>
                <td className="px-4 py-3">1 lb - 3 lb</td>
                <td className="px-4 py-3">$5.30 - $6.93 (按阶梯递增)</td>
                <td className="px-4 py-3">$5.60 - $7.34 (按阶梯递增)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">大号标准 (超重)</td>
                <td className="px-4 py-3">3 lb - 20 lb</td>
                <td className="px-4 py-3">$7.23 + $0.08 / 每额外 4 oz</td>
                <td className="px-4 py-3">$7.77 + $0.08 / 每额外 4 oz</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-lg text-gray-900">大件尺寸 (Oversize)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 rounded-l-xl font-semibold">尺寸分段</th>
                <th className="px-4 py-3 font-semibold">基础费率 (非旺季)</th>
                <th className="px-4 py-3 font-semibold">基础费率 (旺季)</th>
                <th className="px-4 py-3 rounded-r-xl font-semibold">附加费率 (超出首重后)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="px-4 py-3 font-medium">小号大件 (Small Oversize)</td>
                <td className="px-4 py-3">$7.55 (首重 1 lb)</td>
                <td className="px-4 py-3">$8.05 (首重 1 lb)</td>
                <td className="px-4 py-3">+$0.38 / lb</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">大号大件 (Large Oversize)</td>
                <td className="px-4 py-3">$9.35 (首重 1 lb)</td>
                <td className="px-4 py-3">$9.85 (首重 1 lb)</td>
                <td className="px-4 py-3">+$0.38 / lb</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">超大件 0-50 lb</td>
                <td className="px-4 py-3">$26.33 (首重 1 lb)</td>
                <td className="px-4 py-3">$29.06 (首重 1 lb)</td>
                <td className="px-4 py-3">+$0.38 / lb</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">超大件 50-70 lb</td>
                <td className="px-4 py-3">$37.32 (首重 51 lb)</td>
                <td className="px-4 py-3">$42.93 (首重 51 lb)</td>
                <td className="px-4 py-3">+$0.75 / lb</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">超大件 70-150 lb</td>
                <td className="px-4 py-3">$51.32 (首重 71 lb)</td>
                <td className="px-4 py-3">$59.23 (首重 71 lb)</td>
                <td className="px-4 py-3">+$0.75 / lb</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">超大件 150 lb+</td>
                <td className="px-4 py-3">$194.95 (首重 151 lb)</td>
                <td className="px-4 py-3">$203.46 (首重 151 lb)</td>
                <td className="px-4 py-3">+$0.19 / lb</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">特大号商品</td>
                <td className="px-4 py-3">$194.95 (首重 151 lb)</td>
                <td className="px-4 py-3">$203.46 (首重 151 lb)</td>
                <td className="px-4 py-3">+$0.19 / lb</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function EUFeeTable() {
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <Globe size={20} />
        </div>
        <h2 className="text-2xl font-bold">欧洲 (EU) FBA 配送费率结构</h2>
      </div>

      <div className="bg-emerald-50/50 p-4 rounded-2xl flex gap-3 text-sm text-emerald-800">
        <Info size={18} className="shrink-0 mt-0.5" />
        <p>
          <strong>注意：</strong> 欧洲各国的具体费率（如 UK, DE, FR, IT, ES）会有所不同，且受本地配送或泛欧计划（Pan-EU）影响。以下展示的是通用的尺寸分段和计费逻辑结构。
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-lg text-gray-900">标准尺寸 (Standard Size)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 rounded-l-xl font-semibold">尺寸分段</th>
                <th className="px-4 py-3 font-semibold">重量阶梯</th>
                <th className="px-4 py-3 rounded-r-xl font-semibold">计费特点</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="px-4 py-3 font-medium">信封 (Envelope)</td>
                <td className="px-4 py-3">≤ 80g / 210g / 460g / 960g</td>
                <td className="px-4 py-3">按实际重量计费，分小/标准/大号信封。</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">包裹 (Parcel)</td>
                <td className="px-4 py-3">从 150g 到 11.9kg 细分多个阶梯</td>
                <td className="px-4 py-3">取实际重量与体积重量的较大值。</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-lg text-gray-900">大件尺寸 (Oversize)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 rounded-l-xl font-semibold">尺寸分段</th>
                <th className="px-4 py-3 font-semibold">重量阶梯</th>
                <th className="px-4 py-3 rounded-r-xl font-semibold">计费特点</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="px-4 py-3 font-medium">小号超标准 (Small Oversize)</td>
                <td className="px-4 py-3">≤ 760g / 1.26kg / 1.76kg</td>
                <td className="px-4 py-3">取实际重量与体积重量的较大值。</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">标准超标准 (Standard Oversize)</td>
                <td className="px-4 py-3">从 760g 到 23kg 细分阶梯</td>
                <td className="px-4 py-3">取实际重量与体积重量的较大值。</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">大号/极重超标准 (Large/Heavy)</td>
                <td className="px-4 py-3">从 4.76kg 到 31.5kg 细分阶梯</td>
                <td className="px-4 py-3">大号超标准及以上需收取更高的基础费率。</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function CAFeeTable() {
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
          <Globe size={20} />
        </div>
        <h2 className="text-2xl font-bold">加拿大 (CA) FBA 配送费率结构</h2>
      </div>

      <div className="bg-red-50/50 p-4 rounded-2xl flex gap-3 text-sm text-red-800">
        <Info size={18} className="shrink-0 mt-0.5" />
        <p>
          <strong>注意：</strong> 加拿大站点的费率以 CAD (加元) 计费。大件商品会根据首重和续重收取费用。
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-lg text-gray-900">标准尺寸 (Standard Size)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 rounded-l-xl font-semibold">尺寸分段</th>
                <th className="px-4 py-3 font-semibold">首重/基础费率</th>
                <th className="px-4 py-3 rounded-r-xl font-semibold">续重费率</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="px-4 py-3 font-medium">信封 (Envelope)</td>
                <td className="px-4 py-3">CAD $3.30 - $3.60 (按克数阶梯)</td>
                <td className="px-4 py-3">-</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">标准尺寸 (Standard)</td>
                <td className="px-4 py-3">CAD $4.95 - $6.50 (首重 500g)</td>
                <td className="px-4 py-3">+ CAD $0.45 / 每 500g (超出首重)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-lg text-gray-900">大件尺寸 (Oversize)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 rounded-l-xl font-semibold">尺寸分段</th>
                <th className="px-4 py-3 font-semibold">首重/基础费率</th>
                <th className="px-4 py-3 rounded-r-xl font-semibold">续重费率</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="px-4 py-3 font-medium">小号大件 (Small Oversize)</td>
                <td className="px-4 py-3">CAD $9.50 (首重 500g)</td>
                <td className="px-4 py-3">+ CAD $0.45 / 每 500g</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">中号大件 (Medium Oversize)</td>
                <td className="px-4 py-3">CAD $11.50 (首重 500g)</td>
                <td className="px-4 py-3">+ CAD $0.45 / 每 500g</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">大号大件 (Large Oversize)</td>
                <td className="px-4 py-3">CAD $25.00 (首重 500g)</td>
                <td className="px-4 py-3">+ CAD $0.45 / 每 500g</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AUFeeTable() {
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-2xl bg-yellow-50 text-yellow-600 flex items-center justify-center">
          <Globe size={20} />
        </div>
        <h2 className="text-2xl font-bold">澳大利亚 (AU) FBA 配送费率结构</h2>
      </div>

      <div className="bg-yellow-50/50 p-4 rounded-2xl flex gap-3 text-sm text-yellow-800">
        <Info size={18} className="shrink-0 mt-0.5" />
        <p>
          <strong>注意：</strong> 澳大利亚站点的费率以 AUD (澳元) 计费。体积重除数为 4000。
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-lg text-gray-900">标准尺寸 (Standard Size)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 rounded-l-xl font-semibold">尺寸分段</th>
                <th className="px-4 py-3 font-semibold">重量阶梯</th>
                <th className="px-4 py-3 rounded-r-xl font-semibold">费率 (AUD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="px-4 py-3 font-medium">信封 (Envelope)</td>
                <td className="px-4 py-3">≤ 100g / 250g / 500g</td>
                <td className="px-4 py-3">AUD $2.15 - $3.48</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium" rowSpan={4}>包裹 (Parcel)</td>
                <td className="px-4 py-3">≤ 250g</td>
                <td className="px-4 py-3">AUD $5.16</td>
              </tr>
              <tr>
                <td className="px-4 py-3">≤ 500g</td>
                <td className="px-4 py-3">AUD $6.23</td>
              </tr>
              <tr>
                <td className="px-4 py-3">≤ 1 kg</td>
                <td className="px-4 py-3">AUD $7.68</td>
              </tr>
              <tr>
                <td className="px-4 py-3">1 kg - 12 kg</td>
                <td className="px-4 py-3">AUD $8.86 - $15.52 (按阶梯)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-lg text-gray-900">大件尺寸 (Oversize)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-4 py-3 rounded-l-xl font-semibold">尺寸分段</th>
                <th className="px-4 py-3 font-semibold">重量阶梯</th>
                <th className="px-4 py-3 rounded-r-xl font-semibold">费率 (AUD)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              <tr>
                <td className="px-4 py-3 font-medium">小号大件 (Small Oversize)</td>
                <td className="px-4 py-3">≤ 2 kg</td>
                <td className="px-4 py-3">AUD $11.02</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">标准大件 (Standard Oversize)</td>
                <td className="px-4 py-3">≤ 22 kg</td>
                <td className="px-4 py-3">AUD $12.35 - $31.14 (按阶梯)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">大号大件 (Large Oversize)</td>
                <td className="px-4 py-3">≤ 35 kg</td>
                <td className="px-4 py-3">AUD $19.33 - $40.81 (按阶梯)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium">特殊大件 (Special Oversize)</td>
                <td className="px-4 py-3">≤ 35 kg</td>
                <td className="px-4 py-3">AUD $26.85 - $48.33 (按阶梯)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
