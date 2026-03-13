import React from 'react';
import { ArrowLeft, BookOpen, Globe, Scale, Ruler, DollarSign } from 'lucide-react';

interface RulesPageProps {
  onBack: () => void;
}

export default function RulesPage({ onBack }: RulesPageProps) {
  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans">
      {/* Header */}
      <header className="bg-white/80 border-b border-black/5 sticky top-0 z-40 backdrop-blur-md px-8 h-16 flex items-center gap-4">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 text-gray-400 hover:text-emerald-600 transition-colors rounded-xl hover:bg-emerald-50"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex items-center gap-2">
          <BookOpen size={20} className="text-emerald-600" />
          <h1 className="font-bold text-lg tracking-tight">FBA 计费规则库 (2026标准)</h1>
        </div>
      </header>

      <main className="p-8 max-w-5xl mx-auto space-y-8">
        
        {/* US Rules */}
        <section className="bg-white rounded-3xl p-8 shadow-sm border border-black/5">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Globe size={20} />
            </div>
            <h2 className="text-2xl font-bold">美国 (US)</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <Scale size={16} className="text-gray-400" />
                体积重计算公式
              </h3>
              <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-2xl">
                体积重量 (lb) = (长 × 宽 × 高) in³ / 139
              </p>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <Ruler size={16} className="text-gray-400" />
                发货重量 (Shipping Weight)
              </h3>
              <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-2xl">
                取 实际重量 和 体积重量 中的较大值。<br/>
                <span className="text-xs text-gray-500 mt-1 block">* 小号标准尺寸 (Small Standard) 和 超大件（150 磅以上[不含 150 磅]）直接使用实际重量。</span>
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <DollarSign size={16} className="text-gray-400" />
              主要尺寸分段阈值
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-4 py-3 rounded-l-xl font-semibold">尺寸分段</th>
                    <th className="px-4 py-3 font-semibold">重量限制</th>
                    <th className="px-4 py-3 font-semibold">最长边</th>
                    <th className="px-4 py-3 font-semibold">次长边</th>
                    <th className="px-4 py-3 rounded-r-xl font-semibold">最短边</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr>
                    <td className="px-4 py-3 font-medium">小号标准 (Small Standard)</td>
                    <td className="px-4 py-3">≤ 16 oz</td>
                    <td className="px-4 py-3">≤ 15"</td>
                    <td className="px-4 py-3">≤ 12"</td>
                    <td className="px-4 py-3">≤ 0.75"</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">大号标准 (Large Standard)</td>
                    <td className="px-4 py-3">≤ 20 lb</td>
                    <td className="px-4 py-3">≤ 18"</td>
                    <td className="px-4 py-3">≤ 14"</td>
                    <td className="px-4 py-3">≤ 8"</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">小号大件 (Small Oversize)</td>
                    <td className="px-4 py-3">≤ 50 lb</td>
                    <td className="px-4 py-3">≤ 37"</td>
                    <td className="px-4 py-3">≤ 28"</td>
                    <td className="px-4 py-3">≤ 20"</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">大号大件 (Large Oversize)</td>
                    <td className="px-4 py-3">≤ 50 lb</td>
                    <td className="px-4 py-3">≤ 59"</td>
                    <td className="px-4 py-3">≤ 33"</td>
                    <td className="px-4 py-3">≤ 33"</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">超大件 (Extra Large)</td>
                    <td className="px-4 py-3">0-150 lb</td>
                    <td className="px-4 py-3 text-gray-500" colSpan={3}>最长边 &gt; 59" 或 次长边 &gt; 33" 或 最短边 &gt; 33" 或 长度+周长 &gt; 130"</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">特大号商品 (Special Oversize)</td>
                    <td className="px-4 py-3">≤ 150 lb</td>
                    <td className="px-4 py-3 text-gray-500" colSpan={3}>最长边 &gt; 96" 或 长度+周长 &gt; 130"</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* EU Rules */}
        <section className="bg-white rounded-3xl p-8 shadow-sm border border-black/5">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Globe size={20} />
            </div>
            <h2 className="text-2xl font-bold">欧洲 (EU - UK/DE/FR/IT/ES/NL/PL/BE/SE)</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <Scale size={16} className="text-gray-400" />
                体积重计算公式
              </h3>
              <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-2xl">
                体积重量 (kg) = (长 × 宽 × 高) cm³ / 5000
              </p>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <Ruler size={16} className="text-gray-400" />
                发货重量 (Shipping Weight)
              </h3>
              <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-2xl">
                包裹 (Parcel) 和 标准超大件 (Standard Oversize) 取 实际重量 和 体积重量 中的较大值。<br/>
                <span className="text-xs text-gray-500 mt-1 block">* 信封 (Envelope) 和 特殊超大件 (Special Oversize) 直接使用实际重量。</span>
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <DollarSign size={16} className="text-gray-400" />
              主要尺寸分段阈值
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-4 py-3 rounded-l-xl font-semibold">尺寸分段</th>
                    <th className="px-4 py-3 font-semibold">重量限制</th>
                    <th className="px-4 py-3 font-semibold">最长边</th>
                    <th className="px-4 py-3 font-semibold">次长边</th>
                    <th className="px-4 py-3 rounded-r-xl font-semibold">最短边</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr>
                    <td className="px-4 py-3 font-medium">信封 (Envelope)</td>
                    <td className="px-4 py-3">≤ 960g</td>
                    <td className="px-4 py-3">≤ 33 cm</td>
                    <td className="px-4 py-3">≤ 23 cm</td>
                    <td className="px-4 py-3">≤ 2.5-6 cm</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">包裹 (Parcel)</td>
                    <td className="px-4 py-3">≤ 11.9 kg</td>
                    <td className="px-4 py-3">≤ 35-45 cm</td>
                    <td className="px-4 py-3">≤ 25-34 cm</td>
                    <td className="px-4 py-3">≤ 7-26 cm</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">小号超标准 (Small Oversize)</td>
                    <td className="px-4 py-3">≤ 1.76 kg</td>
                    <td className="px-4 py-3">≤ 61 cm</td>
                    <td className="px-4 py-3">≤ 46 cm</td>
                    <td className="px-4 py-3">≤ 46 cm</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">标准超标准 (Standard Oversize)</td>
                    <td className="px-4 py-3">≤ 23 kg</td>
                    <td className="px-4 py-3">≤ 101-120 cm</td>
                    <td className="px-4 py-3">≤ 60 cm</td>
                    <td className="px-4 py-3">≤ 60 cm</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">极重超标准 (Heavy Oversize)</td>
                    <td className="px-4 py-3">≤ 31.5 kg</td>
                    <td className="px-4 py-3">≤ 175 cm</td>
                    <td className="px-4 py-3 text-gray-400" colSpan={2}>长度+周长 ≤ 360 cm</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* CA Rules */}
        <section className="bg-white rounded-3xl p-8 shadow-sm border border-black/5">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
              <Globe size={20} />
            </div>
            <h2 className="text-2xl font-bold">加拿大 (CA)</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <Scale size={16} className="text-gray-400" />
                体积重计算公式
              </h3>
              <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-2xl">
                体积重量 (kg) = (长 × 宽 × 高) cm³ / 5000
              </p>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <Ruler size={16} className="text-gray-400" />
                发货重量 (Shipping Weight)
              </h3>
              <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-2xl">
                取 实际重量 和 体积重量 中的较大值。<br/>
                <span className="text-xs text-gray-500 mt-1 block">* 信封 (Envelope) 档位直接使用实际重量。</span>
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <DollarSign size={16} className="text-gray-400" />
              主要尺寸分段阈值
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-4 py-3 rounded-l-xl font-semibold">尺寸分段</th>
                    <th className="px-4 py-3 font-semibold">重量限制</th>
                    <th className="px-4 py-3 font-semibold">最长边</th>
                    <th className="px-4 py-3 font-semibold">次长边</th>
                    <th className="px-4 py-3 rounded-r-xl font-semibold">最短边</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr>
                    <td className="px-4 py-3 font-medium">信封 (Envelope)</td>
                    <td className="px-4 py-3">≤ 500g</td>
                    <td className="px-4 py-3">≤ 38 cm</td>
                    <td className="px-4 py-3">≤ 27 cm</td>
                    <td className="px-4 py-3">≤ 2 cm</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">标准尺寸 (Standard)</td>
                    <td className="px-4 py-3">≤ 9 kg</td>
                    <td className="px-4 py-3">≤ 45 cm</td>
                    <td className="px-4 py-3">≤ 35 cm</td>
                    <td className="px-4 py-3">≤ 20 cm</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">小号大件 (Small Oversize)</td>
                    <td className="px-4 py-3">≤ 32 kg</td>
                    <td className="px-4 py-3">≤ 152 cm</td>
                    <td className="px-4 py-3">≤ 76 cm</td>
                    <td className="px-4 py-3 text-gray-400">长度+周长 ≤ 330 cm</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">中号大件 (Medium Oversize)</td>
                    <td className="px-4 py-3">≤ 68 kg</td>
                    <td className="px-4 py-3">≤ 270 cm</td>
                    <td className="px-4 py-3 text-gray-400" colSpan={2}>长度+周长 ≤ 330 cm</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">大号大件 (Large Oversize)</td>
                    <td className="px-4 py-3">≤ 68 kg</td>
                    <td className="px-4 py-3">≤ 270 cm</td>
                    <td className="px-4 py-3 text-gray-400" colSpan={2}>长度+周长 ≤ 419 cm</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* AU Rules */}
        <section className="bg-white rounded-3xl p-8 shadow-sm border border-black/5">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-yellow-50 text-yellow-600 flex items-center justify-center">
              <Globe size={20} />
            </div>
            <h2 className="text-2xl font-bold">澳大利亚 (AU)</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <Scale size={16} className="text-gray-400" />
                体积重计算公式
              </h3>
              <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-2xl">
                体积重量 (kg) = (长 × 宽 × 高) cm³ / 4000
              </p>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-bold text-gray-900 flex items-center gap-2">
                <Ruler size={16} className="text-gray-400" />
                发货重量 (Shipping Weight)
              </h3>
              <p className="text-sm text-gray-600 bg-gray-50 p-4 rounded-2xl">
                取 实际重量 和 体积重量 中的较大值。<br/>
                <span className="text-xs text-gray-500 mt-1 block">* 信封 (Envelope) 档位直接使用实际重量。</span>
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <DollarSign size={16} className="text-gray-400" />
              主要尺寸分段阈值
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-4 py-3 rounded-l-xl font-semibold">尺寸分段</th>
                    <th className="px-4 py-3 font-semibold">重量限制</th>
                    <th className="px-4 py-3 font-semibold">最长边</th>
                    <th className="px-4 py-3 font-semibold">次长边</th>
                    <th className="px-4 py-3 rounded-r-xl font-semibold">最短边</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr>
                    <td className="px-4 py-3 font-medium">信封 (Envelope)</td>
                    <td className="px-4 py-3">≤ 975g</td>
                    <td className="px-4 py-3">≤ 33 cm</td>
                    <td className="px-4 py-3">≤ 23 cm</td>
                    <td className="px-4 py-3">≤ 1-5 cm</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">包裹 (Parcel)</td>
                    <td className="px-4 py-3">≤ 12 kg</td>
                    <td className="px-4 py-3">≤ 45 cm</td>
                    <td className="px-4 py-3">≤ 34 cm</td>
                    <td className="px-4 py-3">≤ 20 cm</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">小号大件 (Small Oversize)</td>
                    <td className="px-4 py-3">≤ 2 kg</td>
                    <td className="px-4 py-3">≤ 61 cm</td>
                    <td className="px-4 py-3">≤ 46 cm</td>
                    <td className="px-4 py-3">≤ 46 cm</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">标准大件 (Standard Oversize)</td>
                    <td className="px-4 py-3">≤ 22 kg</td>
                    <td className="px-4 py-3">≤ 105 cm</td>
                    <td className="px-4 py-3">≤ 60 cm</td>
                    <td className="px-4 py-3">≤ 60 cm</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">大号大件 (Large Oversize)</td>
                    <td className="px-4 py-3">≤ 35 kg</td>
                    <td className="px-4 py-3 text-gray-400" colSpan={3}>无明确单边限制，受重量限制</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}
