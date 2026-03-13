/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Calculator, 
  Package, 
  Trash2, 
  FileText, 
  Info, 
  Zap, 
  ArrowRight,
  CheckCircle2,
  Sparkles,
  LayoutGrid,
  RefreshCw,
  Scale,
  Maximize2,
  DollarSign,
  Settings2,
  FileSpreadsheet,
  MousePointer2,
  Copy,
  Check,
  BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProductDimensions, CalculationResult, LengthUnit, WeightUnit, AppMode, COUNTRIES } from './types';
import { calculateFbaFee, parseBulkInput, calculateMultiCountry } from './calculator';
import { buildOptimizationReport } from './optimization';
import RulesPage from './RulesPage';
import FeeStandardsPage from './FeeStandardsPage';
// @ts-ignore
import calculatorCode from './calculator.ts?raw';

export default function App() {
  const [activeTab, setActiveTab] = useState<'single' | 'bulk'>('single');
  const [appMode, setAppMode] = useState<AppMode>('multi-product');
  const [selectedCountry, setSelectedCountry] = useState<string>("US");
  const [lengthUnit, setLengthUnit] = useState<LengthUnit>('cm');
  const [weightUnit, setWeightUnit] = useState<WeightUnit>('kg');
  
  const [singleInputRaw, setSingleInputRaw] = useState({
    length: '',
    width: '',
    height: '',
    weight: '',
    price: '',
    isSpecialProduct: false
  });
  const [bulkInput, setBulkInput] = useState('');
  const [isBulkSpecialProduct, setIsBulkSpecialProduct] = useState(false);
  const [results, setResults] = useState<CalculationResult[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [analysisCopySuccess, setAnalysisCopySuccess] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const [tableCopySuccess, setTableCopySuccess] = useState(false);
  const [col1CopySuccess, setCol1CopySuccess] = useState(false);
  const [col2CopySuccess, setCol2CopySuccess] = useState(false);
  const [isBulkFocused, setIsBulkFocused] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [showRulesPage, setShowRulesPage] = useState(false);
  const [showFeeStandardsPage, setShowFeeStandardsPage] = useState(false);
  const [selectedAiCountries, setSelectedAiCountries] = useState<string[]>([]);

  const availableAiCountries = useMemo(() => {
    return Array.from(new Set(results.map(r => r.country).filter(Boolean))) as string[];
  }, [results]);

  const translateSizeTier = (tier: string) => {
    const mapping: Record<string, string> = {
      "Small Standard": "小号标准尺寸",
      "Large Standard": "大号标准尺寸",
      "Small Oversize": "小号大件",
      "Medium Oversize": "中号大件",
      "Large Oversize": "大号大件",
      "Special Oversize": "特大号商品",
      "Extra Large (0-50lb)": "超大件 (0-50lb)",
      "Extra Large (50-70lb)": "超大件 (50-70lb)",
      "Extra Large (70-150lb)": "超大件 (70-150lb)",
      "Extra Large (150lb+)": "超大件 (150lb+)",
      "Small Envelope": "小号信封",
      "Standard Envelope": "标准信封",
      "Large Envelope": "大号信封",
      "Parcel": "包裹",
      "Small Oversize (AU)": "小号大件",
      "Standard Oversize (AU)": "标准大件",
      "Large Oversize (AU)": "大号大件",
      "Special Oversize (AU)": "特殊大件",
      // EU Tiers
      "极轻信封": "极轻信封",
      "轻型信封": "轻型信封",
      "标准信封": "标准信封",
      "大信封": "大信封",
      "大号信封": "大号信封",
      "特大号信封": "特大号信封",
      "超大信封": "超大信封",
      "小包裹": "小包裹",
      "小号包裹 1": "小号包裹 1",
      "小号包裹 2": "小号包裹 2",
      "小号包裹 3": "小号包裹 3",
      "中号包裹 1": "中号包裹 1",
      "中号包裹 2": "中号包裹 2",
      "大号包裹 1": "大号包裹 1",
      "标准包裹": "标准包裹",
      "小号大件": "小号大件",
      "小号超标准": "小号超标准",
      "轻型标准大件": "轻型标准大件",
      "轻型标准超标准": "轻型标准超标准",
      "重型标准大件": "重型标准大件",
      "重型标准超标准": "重型标准超标准",
      "大型标准大件": "大型标准大件",
      "大号标准超标准": "大号标准超标准",
      "超大件": "超大件",
      "特大号超标准": "特大号超标准",
      "重型大件": "重型大件",
      "极重超标准": "极重超标准",
      "特殊大件": "特殊大件",
      "特殊超标准": "特殊超标准"
    };
    let translated = mapping[tier] || tier;
    return translated.replace(/\s*\(AU\)$/, "");
  };

  const copyToClipboard = (text: string, type: 'table' | 'col1' | 'col2') => {
    navigator.clipboard.writeText(text);
    if (type === 'table') {
      setTableCopySuccess(true);
      setTimeout(() => setTableCopySuccess(false), 2000);
    } else if (type === 'col1') {
      setCol1CopySuccess(true);
      setTimeout(() => setCol1CopySuccess(false), 2000);
    } else if (type === 'col2') {
      setCol2CopySuccess(true);
      setTimeout(() => setCol2CopySuccess(false), 2000);
    }
  };

  const copyAnalysis = () => {
    if (!aiAnalysis) return;
    navigator.clipboard.writeText(aiAnalysis);
    setAnalysisCopySuccess(true);
    setTimeout(() => setAnalysisCopySuccess(false), 2000);
  };

  const copyFullTable = () => {
    if (results.length === 0) return;
    const headers = ["国家", "产品参数", "计费标准", "尺寸分段", "FBA(非旺季)", "FBA(旺季)"].join('\t');
        const rows = results.map(r => [
      r.country || '-',
      `${r.input.length}x${r.input.width}x${r.input.height} ${r.input.lengthUnit} (${r.input.weight}${r.input.weightUnit})`,
      `${r.internal.lengthIn.toFixed(1)}"x${r.internal.widthIn.toFixed(1)}"x${r.internal.heightIn.toFixed(1)}" (${r.internal.weightLb.toFixed(2)}lb)`,
      translateSizeTier(r.sizeTier),
      `${r.symbol}${r.fbaFee.toFixed(2)}`,
      `${r.symbol}${r.peakFbaFee.toFixed(2)}`
    ].join('\t'));
    copyToClipboard([headers, ...rows].join('\n'), 'table');
  };

  const copyColumn = (isPeak: boolean) => {
    if (results.length === 0) return;
    const header = isPeak ? "FBA(旺季)" : "FBA(非旺季)";
    const rows = results.map(r => isPeak ? `${r.symbol}${r.peakFbaFee.toFixed(2)}` : `${r.symbol}${r.fbaFee.toFixed(2)}`);
    copyToClipboard([header, ...rows].join('\n'), isPeak ? 'col2' : 'col1');
  };

  const parsedBulkData = useMemo(() => {
    if (!bulkInput.trim()) return [];
    const cleanInput = bulkInput.split('\n').filter(line => /\d/.test(line)).join('\n');
    return parseBulkInput(cleanInput, lengthUnit, weightUnit);
  }, [bulkInput, lengthUnit, weightUnit]);

  const handleCalculateSingle = () => {
    const input = {
      length: parseFloat(singleInputRaw.length) || 0,
      width: parseFloat(singleInputRaw.width) || 0,
      height: parseFloat(singleInputRaw.height) || 0,
      weight: parseFloat(singleInputRaw.weight) || 0,
      price: parseFloat(singleInputRaw.price) || 0,
      isSpecialProduct: singleInputRaw.isSpecialProduct
    };

    if (appMode === 'multi-product') {
      const country = COUNTRIES.find(c => c.code === selectedCountry);
      const res = calculateFbaFee({ ...input, lengthUnit, weightUnit }, selectedCountry);
      setResults([{
        ...res,
        country: country?.name,
        currency: country?.currency,
        symbol: country?.symbol,
        exchangeRate: country?.exchangeRate
      }, ...results]);
    } else {
      const countryResults = calculateMultiCountry({ ...input, lengthUnit, weightUnit });
      setResults(countryResults);
    }
    setAiAnalysis(null);
  };

  const handleCalculateBulk = () => {
    if (!bulkInput.trim()) return;
    // Filter out header row if present
    const cleanInput = bulkInput.split('\n').filter(line => {
      const hasNumbers = /\d/.test(line);
      return hasNumbers;
    }).join('\n');
    
    const items = parseBulkInput(cleanInput, lengthUnit, weightUnit);
    const country = COUNTRIES.find(c => c.code === selectedCountry);
    const newResults = items.map(item => {
      const res = calculateFbaFee({ ...item, isSpecialProduct: isBulkSpecialProduct }, selectedCountry);
      return {
        ...res,
        country: country?.name,
        currency: country?.currency,
        symbol: country?.symbol,
        exchangeRate: country?.exchangeRate
      };
    });
    setResults([...newResults, ...results]);
    setAiAnalysis(null);
  };

  const copyHeaders = () => {
    const headers = `长度(${lengthUnit.toUpperCase()})\t宽度(${lengthUnit.toUpperCase()})\t高度(${lengthUnit.toUpperCase()})\t重量(${weightUnit.toUpperCase()})\t价格(USD)`;
    // Add 5 empty rows to make it look like a "blank table" in Excel
    const template = headers + '\n' + '\t\t\t\t\n'.repeat(5);
    navigator.clipboard.writeText(template);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const clearAll = () => {
    setResults([]);
    setBulkInput('');
    setIsBulkSpecialProduct(false);
    setAiAnalysis(null);
  };

  const runAiAnalysis = async () => {
    if (results.length === 0) return;
    
    let filteredResults = results;
    if (appMode === 'multi-country' && selectedAiCountries.length > 0) {
      filteredResults = results.filter(r => selectedAiCountries.includes(r.country || ''));
    }
    
    setIsAnalyzing(true);
    setIsAiModalOpen(false);
    try {
      if (filteredResults.length === 0) {
        setAiAnalysis("暂无可分析数据。");
        return;
      }
      const report = buildOptimizationReport(filteredResults);
      setAiAnalysis(report || "暂无可分析数据。");
    } catch (error) {
      console.error("Analysis failed:", error);
      setAiAnalysis("分析生成失败，请稍后再试。");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (showRulesPage) {
    return <RulesPage onBack={() => setShowRulesPage(false)} />;
  }

  if (showFeeStandardsPage) {
    return <FeeStandardsPage onBack={() => setShowFeeStandardsPage(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-emerald-100 flex">
      {/* Analysis Country Selection Modal */}
      <AnimatePresence>
        {isAiModalOpen && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
            >
              <div className="p-6 border-b border-black/5">
                <h3 className="text-lg font-bold text-gray-900">选择要分析的国家</h3>
                <p className="text-xs text-gray-500 mt-1">请选择您希望重点分析的市场</p>
              </div>
              <div className="p-6 max-h-[60vh] overflow-y-auto">
                <div className="space-y-3">
                  {availableAiCountries.map(country => (
                    <label key={country} className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 hover:bg-emerald-50 cursor-pointer transition-colors">
                      <input 
                        type="checkbox" 
                        checked={selectedAiCountries.includes(country)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedAiCountries([...selectedAiCountries, country]);
                          } else {
                            setSelectedAiCountries(selectedAiCountries.filter(c => c !== country));
                          }
                        }}
                        className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                      />
                      <span className="text-sm font-bold text-gray-700">{country}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="p-6 border-t border-black/5 flex gap-3 bg-gray-50">
                <button 
                  onClick={() => setIsAiModalOpen(false)}
                  className="flex-1 py-2.5 text-sm font-bold text-gray-600 hover:bg-gray-200 rounded-xl transition-colors"
                >
                  取消
                </button>
                <button 
                  onClick={runAiAnalysis}
                  disabled={selectedAiCountries.length === 0}
                  className="flex-1 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  开始分析
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Sidebar - App Mode Switcher */}
      <aside className="w-16 bg-white border-r border-black/5 flex flex-col items-center py-8 sticky top-0 h-screen z-50">
        <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200 mb-12 shrink-0">
          <Calculator size={22} />
        </div>
        
        <div className="flex flex-col gap-8 flex-1">
          <button
            onClick={() => { setAppMode('multi-product'); clearAll(); }}
            className={`flex flex-col items-center gap-3 py-6 px-2 transition-all relative group ${
              appMode === 'multi-product' ? 'text-emerald-600' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <LayoutGrid size={20} />
            <span className="text-[11px] font-bold tracking-widest [writing-mode:vertical-rl] [text-orientation:upright] whitespace-nowrap">
              同一国家多产品
            </span>
            {appMode === 'multi-product' && (
              <motion.div 
                layoutId="activeMode"
                className="absolute right-0 top-0 bottom-0 w-1 bg-emerald-600 rounded-l-full" 
              />
            )}
          </button>
          
          <button
            onClick={() => { setAppMode('multi-country'); clearAll(); }}
            className={`flex flex-col items-center gap-3 py-6 px-2 transition-all relative group ${
              appMode === 'multi-country' ? 'text-emerald-600' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <RefreshCw size={20} />
            <span className="text-[11px] font-bold tracking-widest [writing-mode:vertical-rl] [text-orientation:upright] whitespace-nowrap">
              同一产品多国家
            </span>
            {appMode === 'multi-country' && (
              <motion.div 
                layoutId="activeMode"
                className="absolute right-0 top-0 bottom-0 w-1 bg-emerald-600 rounded-l-full" 
              />
            )}
          </button>
        </div>

        <div className="flex flex-col gap-2 shrink-0">
          <button 
            onClick={() => setShowFeeStandardsPage(true)}
            className="p-3 text-gray-400 hover:text-emerald-600 transition-colors rounded-xl hover:bg-emerald-50"
            title="查看FBA费率标准"
          >
            <DollarSign size={20} />
          </button>

          <button 
            onClick={() => setShowRulesPage(true)}
            className="p-3 text-gray-400 hover:text-emerald-600 transition-colors rounded-xl hover:bg-emerald-50"
            title="查看FBA计费规则"
          >
            <BookOpen size={20} />
          </button>
          
          <button 
            onClick={clearAll}
            className="p-3 text-gray-400 hover:text-red-500 transition-colors rounded-xl hover:bg-red-50"
            title="Clear All"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="bg-white/80 border-b border-black/5 sticky top-0 z-40 backdrop-blur-md px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="font-bold text-lg tracking-tight">FBA Fee Master</h1>
            <div className="h-4 w-px bg-gray-200" />
            <p className="text-[10px] uppercase tracking-widest font-bold text-emerald-600">
              {appMode === 'multi-product' ? 'Market Research Mode' : 'Cross-Border Comparison'}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[10px] uppercase tracking-widest font-semibold text-gray-400">US 2026 Standards</span>
          </div>
        </header>

        <main className="p-8 flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-[35%_1fr] gap-8 items-stretch">
            
            {/* Left Column: Input, Settings, and Small Blocks (35%) */}
            <div className="flex flex-col gap-6">
              {/* Input Section */}
              <section className="bg-white rounded-2xl p-6 shadow-sm border border-black/5 flex flex-col h-[480px] shrink-0">
                <div className="flex items-center justify-between mb-6 shrink-0">
                  <div className="flex items-center gap-2">
                    <Package size={18} className="text-emerald-600" />
                    <h2 className="font-bold text-base">产品输入与设置</h2>
                  </div>
                  {appMode === 'multi-product' && (
                    <div className="flex bg-gray-100 p-1 rounded-lg">
                      <button 
                        onClick={() => setActiveTab('single')}
                        className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all ${activeTab === 'single' ? 'bg-white shadow-sm text-emerald-600' : 'text-gray-500 hover:text-gray-700'}`}
                      >
                        单个输入
                      </button>
                      <button 
                        onClick={() => setActiveTab('bulk')}
                        className={`px-3 py-1 text-[11px] font-bold rounded-md transition-all ${activeTab === 'bulk' ? 'bg-white shadow-sm text-emerald-600' : 'text-gray-500 hover:text-gray-700'}`}
                      >
                        批量识别
                      </button>
                    </div>
                  )}
                </div>

                {/* Settings Row with Labels */}
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {appMode === 'multi-product' && (
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">调研国家</label>
                      <select 
                        value={selectedCountry}
                        onChange={(e) => setSelectedCountry(e.target.value)}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold text-gray-700 focus:ring-2 focus:ring-emerald-500 outline-none"
                      >
                        {COUNTRIES.map(country => {
                          const flags: Record<string, string> = {
                            'US': '🇺🇸', 'UK': '🇬🇧', 'DE': '🇩🇪', 'FR': '🇫🇷', 
                            'IT': '🇮🇹', 'ES': '🇪🇸', 'NL': '🇳🇱', 'PL': '🇵🇱', 
                            'BE': '🇧🇪', 'SE': '🇸🇪', 'JP': '🇯🇵', 'CA': '🇨🇦', 'AU': '🇦🇺'
                          };
                          return (
                            <option key={country.code} value={country.code}>
                              {flags[country.code] || '🌐'} {country.name}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  )}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">长度单位</label>
                    <select 
                      value={lengthUnit}
                      onChange={(e) => setLengthUnit(e.target.value as LengthUnit)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                    >
                      <option value="cm">厘米 (CM)</option>
                      <option value="in">英寸 (IN)</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">重量单位</label>
                    <select 
                      value={weightUnit}
                      onChange={(e) => setWeightUnit(e.target.value as WeightUnit)}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold focus:ring-2 focus:ring-emerald-500 outline-none"
                    >
                      <option value="kg">千克 (KG)</option>
                      <option value="g">克 (G)</option>
                      <option value="lb">磅 (LB)</option>
                      <option value="oz">盎司 (OZ)</option>
                    </select>
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {appMode === 'multi-product' && activeTab === 'bulk' ? (
                    <motion.div 
                      key="bulk"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-4 flex-1 flex flex-col min-h-0"
                    >
                      <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm flex-1 flex flex-col min-h-0">
                        <div className="grid grid-cols-5 bg-gray-50 border-b border-gray-200 text-[9px] font-bold text-gray-500 uppercase tracking-wider shrink-0">
                          <div className="px-2 py-2 border-r border-gray-200">长({lengthUnit})</div>
                          <div className="px-2 py-2 border-r border-gray-200">宽({lengthUnit})</div>
                          <div className="px-2 py-2 border-r border-gray-200">高({lengthUnit})</div>
                          <div className="px-2 py-2 border-r border-gray-200">重({weightUnit})</div>
                          <div className="px-2 py-2">价格</div>
                        </div>
                        <div className="relative group flex-1 overflow-hidden">
                          {(!isBulkFocused && bulkInput.trim()) ? (
                            <div onClick={() => setIsBulkFocused(true)} className="absolute inset-0 bg-white overflow-y-auto cursor-text">
                              <table className="w-full text-[11px] border-collapse">
                                <tbody>
                                  {parsedBulkData.map((item, idx) => (
                                    <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                                      <td className="px-2 py-1.5 border-r border-gray-100 w-1/5">{item.length || '-'}</td>
                                      <td className="px-2 py-1.5 border-r border-gray-100 w-1/5">{item.width || '-'}</td>
                                      <td className="px-2 py-1.5 border-r border-gray-100 w-1/5">{item.height || '-'}</td>
                                      <td className="px-2 py-1.5 border-r border-gray-100 w-1/5">{item.weight || '-'}</td>
                                      <td className="px-2 py-1.5 w-1/5">{item.price || '-'}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <textarea
                              autoFocus={isBulkFocused}
                              value={bulkInput}
                              onFocus={() => setIsBulkFocused(true)}
                              onBlur={() => setIsBulkFocused(false)}
                              onChange={(e) => setBulkInput(e.target.value)}
                              placeholder={`在此处粘贴 Excel 数据...`}
                              className="w-full h-full bg-white p-3 text-xs focus:ring-0 outline-none transition-all resize-none font-mono"
                            />
                          )}
                        </div>
                      </div>
                      <div className="flex gap-3 shrink-0">
                        <button onClick={copyHeaders} className="px-3 py-2 text-[11px] font-bold border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors flex items-center gap-2">
                          <FileSpreadsheet size={14} /> 复制模板
                        </button>
                        <button onClick={handleCalculateBulk} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2">
                          批量解析计算 <ArrowRight size={16} />
                        </button>
                      </div>
                      <div className="flex items-center gap-3 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/50 shrink-0">
                        <input 
                          type="checkbox" 
                          id="bulkSpecialProduct"
                          checked={isBulkSpecialProduct}
                          onChange={(e) => {
                            if (e.target.checked) {
                              alert("产品是否属于“ 婴儿推车及安全防护设备；门窗及淋浴配件；护目镜；鞋类；家具配件；食品杂货及美食产品；家用粘合剂与扎带；家用床品及地毯；行李箱配”之中？\n\n如果是，请确认勾选。勾选后将不计算体积重量。");
                            }
                            setIsBulkSpecialProduct(e.target.checked);
                          }}
                          className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                        />
                        <label htmlFor="bulkSpecialProduct" className="text-xs font-bold text-emerald-800 cursor-pointer flex items-center gap-1">
                          是否属于特别产品 (针对欧洲产品)
                          <Info 
                            size={14} 
                            className="text-emerald-600/50 cursor-pointer" 
                            title="对于大件物品（不包括特殊大件商品）和包裹（不包括以下类别的商品），我们采用体积重量与实际单件重量中的较大值来确定计费重量： 婴儿推车及安全防护设备；门窗及淋浴配件；护目镜；鞋类；家具配件；食品杂货及美食产品；家用粘合剂与扎带；家用床品及地毯；行李箱配，如果产品属于上面类别中，请勾选复选框"
                          />
                        </label>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="single"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">长 ({lengthUnit})</label>
                          <input type="text" value={singleInputRaw.length} onChange={(e) => setSingleInputRaw({...singleInputRaw, length: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="0" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">宽 ({lengthUnit})</label>
                          <input type="text" value={singleInputRaw.width} onChange={(e) => setSingleInputRaw({...singleInputRaw, width: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="0" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">高 ({lengthUnit})</label>
                          <input type="text" value={singleInputRaw.height} onChange={(e) => setSingleInputRaw({...singleInputRaw, height: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="0" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">重 ({weightUnit})</label>
                          <input type="text" value={singleInputRaw.weight} onChange={(e) => setSingleInputRaw({...singleInputRaw, weight: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="0" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">价格 ($)</label>
                          <input type="text" value={singleInputRaw.price} onChange={(e) => setSingleInputRaw({...singleInputRaw, price: e.target.value})} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500 outline-none" placeholder="0.00" />
                        </div>
                        <div className="col-span-2 sm:col-span-3 flex items-center gap-3 bg-emerald-50/50 p-3 rounded-xl border border-emerald-100/50">
                          <input 
                            type="checkbox" 
                            id="specialProduct"
                            checked={singleInputRaw.isSpecialProduct}
                            onChange={(e) => {
                              if (e.target.checked) {
                                alert("产品是否属于“ 婴儿推车及安全防护设备；门窗及淋浴配件；护目镜；鞋类；家具配件；食品杂货及美食产品；家用粘合剂与扎带；家用床品及地毯；行李箱配”之中？\n\n如果是，请确认勾选。勾选后将不计算体积重量。");
                              }
                              setSingleInputRaw({...singleInputRaw, isSpecialProduct: e.target.checked});
                            }}
                            className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                          />
                          <label htmlFor="specialProduct" className="text-xs font-bold text-emerald-800 cursor-pointer flex items-center gap-1">
                            是否属于特别产品 (针对欧洲产品)
                            <Info 
                              size={14} 
                              className="text-emerald-600/50 cursor-pointer" 
                              title="对于大件物品（不包括特殊大件商品）和包裹（不包括以下类别的商品），我们采用体积重量与实际单件重量中的较大值来确定计费重量： 婴儿推车及安全防护设备；门窗及淋浴配件；护目镜；鞋类；家具配件；食品杂货及美食产品；家用粘合剂与扎带；家用床品及地毯；行李箱配，如果产品属于上面类别中，请勾选复选框"
                            />
                          </label>
                        </div>
                        <div className="col-span-2 sm:col-span-3">
                          <button onClick={handleCalculateSingle} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2">
                            {appMode === 'multi-product' ? '添加计算' : '开始对比'} <ArrowRight size={14} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>

              {/* Optimization Analysis Card - Only for multi-country */}
              <AnimatePresence>
                {results.length > 0 && appMode === 'multi-country' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 text-white shadow-xl shadow-indigo-100"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Sparkles size={20} className="text-indigo-200" title="生成优化分析" />
                        <h2 className="font-bold text-base">优化分析</h2>
                        {aiAnalysis && (
                          <button
                            onClick={copyAnalysis}
                            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                            title="复制分析"
                          >
                            {analysisCopySuccess ? <Check size={14} className="text-white" /> : <Copy size={14} className="text-indigo-100" />}
                          </button>
                        )}
                      </div>
                      {!aiAnalysis && (
                        <button 
                          onClick={() => {
                            if (appMode === 'multi-country') {
                              setSelectedAiCountries(availableAiCountries);
                              setIsAiModalOpen(true);
                            } else {
                              runAiAnalysis();
                            }
                          }}
                          disabled={isAnalyzing}
                          className="text-[10px] font-bold bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-colors"
                        >
                          {isAnalyzing ? "分析中..." : "生成分析"}
                        </button>
                      )}
                    </div>

                    {isAnalyzing ? (
                      <div className="flex flex-col items-center justify-center py-8 gap-4">
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <p className="text-xs text-indigo-100 animate-pulse">正在生成分析报告...</p>
                      </div>
                    ) : aiAnalysis ? (
                      <div className="space-y-4">
                        <div className="grid gap-3">
                          {aiAnalysis.split(/\n{2,}/).map((block, blockIndex) => {
                            const lines = block.split('\n').filter(line => line.trim().length > 0);
                            const title = lines[0] || `分析结果 ${blockIndex + 1}`;
                            const body = lines.slice(1);
                            return (
                              <div key={blockIndex} className="bg-white/10 border border-white/20 rounded-xl p-4">
                                <div className="text-xs font-bold text-white">{title}</div>
                                {body.length > 0 && (
                                  <div className="mt-2 space-y-1">
                                    {body.map((line, idx) => (
                                      <div key={idx} className="text-[11px] text-indigo-50/90 leading-relaxed flex gap-2">
                                        <span className="text-indigo-200">•</span>
                                        <span>{line}</span>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                        <button 
                          onClick={() => {
                            if (appMode === 'multi-country') {
                              setSelectedAiCountries(availableAiCountries);
                              setIsAiModalOpen(true);
                            } else {
                              runAiAnalysis();
                            }
                          }} 
                          className="text-[10px] font-bold text-indigo-200 hover:text-white underline"
                        >
                          重新分析
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-indigo-100 opacity-80">
                        点击按钮，选择需要分析的国家，系统将基于计算结果给出优化建议。
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Reference Info Blocks */}
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-emerald-50 p-5 rounded-2xl border border-emerald-100">
                    <h3 className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest mb-3">单位转换参考</h3>
                    <div className="flex flex-col gap-1 text-[10px] font-bold text-emerald-600/70">
                      <div>1 IN = 2.54 CM</div>
                      <div>1 LB = 16 OZ</div>
                      <div>1 KG = 2.204 LB</div>
                      <div>1 OZ = 28.35 G</div>
                    </div>
                    <div className="mt-3 pt-3 border-t border-emerald-100/50">
                      <p className="text-[9px] font-bold text-emerald-700">抛重公式 (US):</p>
                      <p className="text-[10px] font-bold text-emerald-600 mt-0.5">(L" × W" × H") / 139</p>
                    </div>
                  </div>

                  <div className="bg-blue-50 p-5 rounded-2xl border border-blue-100">
                    <h3 className="text-[10px] font-bold text-blue-700 uppercase tracking-widest mb-3">操作提示</h3>
                    <div className="text-[10px] text-blue-800 leading-relaxed space-y-1.5">
                      <p>• 切换侧边栏更改模式</p>
                      <p>• 支持 Excel 复制粘贴</p>
                      <p>• 点击分析获取建议</p>
                      <p>• 自动处理单位转换</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-black/5 shadow-sm mt-auto">
                  <div className="space-y-3">
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span className="text-[11px] font-bold text-gray-700 leading-relaxed">
                        美国 ： 非旺季 2026/1/15（最新） 旺季 2025
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                      <span className="text-[11px] font-bold text-gray-700 leading-relaxed">
                        澳洲 ： 规则唯一（最新）
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shrink-0" />
                      <span className="text-[11px] font-bold text-gray-700 leading-relaxed">
                        加拿大 ： 非旺季 2026/1/15（最新） 旺季 2025
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 rounded-full bg-purple-500 mt-1.5 shrink-0" />
                      <span className="text-[11px] font-bold text-gray-700 leading-relaxed">
                        欧洲 ： 非旺季 2025/10/15（最新） 旺季 2025
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Results Table (65%) */}
            <div className="h-full flex flex-col">
              <section className="bg-white rounded-2xl shadow-sm border border-black/5 overflow-hidden flex flex-col flex-1">
                <div className="p-6 border-b border-black/5 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-3">
                    <LayoutGrid size={18} className="text-emerald-600" />
                    <h2 className="font-bold text-base">计算结果</h2>
                    <button 
                      onClick={copyFullTable}
                      className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors text-gray-400 hover:text-emerald-600"
                      title="复制完整表格"
                    >
                      {tableCopySuccess ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                    </button>
                  </div>
                  <span className="text-xs font-bold text-gray-400 bg-gray-100 px-3 py-1 rounded-full uppercase tracking-wider">
                    {results.length} Records
                  </span>
                </div>
                <div className="flex-1 overflow-auto">
                  <table className="w-full text-left border-collapse min-w-[600px]">
                    <thead className="sticky top-0 bg-white z-10">
                      <tr className="bg-gray-50/50 text-[10px] uppercase tracking-widest font-bold text-gray-400">
                        {(appMode === 'multi-country' || results.some(r => r.country)) && <th className="px-4 py-4 w-16">国家</th>}
                        <th className="px-4 py-4">产品参数</th>
                        <th className="px-4 py-4">计费标准</th>
                        <th className="px-4 py-4 min-w-[140px]">尺寸分段</th>
                        <th className="px-4 py-4 text-right">
                          <div className="flex flex-col items-end gap-1">
                            <div className="flex items-center gap-2">
                              FBA
                              <button 
                                onClick={() => copyColumn(false)}
                                className="p-1 hover:bg-gray-200 rounded transition-colors"
                              >
                                {col1CopySuccess ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                              </button>
                            </div>
                            <span className="text-[9px] font-normal lowercase">(非旺季)</span>
                          </div>
                        </th>
                        <th className="px-4 py-4 text-right">
                          <div className="flex flex-col items-end gap-1">
                            <div className="flex items-center gap-2">
                              FBA
                              <button 
                                onClick={() => copyColumn(true)}
                                className="p-1 hover:bg-gray-200 rounded transition-colors"
                              >
                                {col2CopySuccess ? <Check size={12} className="text-emerald-600" /> : <Copy size={12} />}
                              </button>
                            </div>
                            <span className="text-[9px] font-normal lowercase">(旺季)</span>
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/5">
                      {results.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-20 text-center">
                            <div className="flex flex-col items-center gap-3 text-gray-300">
                              <Zap size={48} strokeWidth={1} />
                              <p className="text-sm font-medium">输入数据以查看计算结果</p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        results.map((res, idx) => (
                          <motion.tr 
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            key={res.id} 
                            className="hover:bg-gray-50/80 transition-colors group"
                          >
                            {(appMode === 'multi-country' || res.country) && (
                              <td className="px-4 py-4">
                                <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                  {COUNTRIES.find(c => c.name === res.country)?.code || res.country}
                                </span>
                              </td>
                            )}
                            <td className="px-4 py-4">
                              <div className="flex flex-col">
                                <span className="text-xs font-bold text-gray-700">
                                  {res.input.length}×{res.input.width}×{res.input.height} {res.input.lengthUnit}
                                </span>
                                <span className="text-[10px] text-gray-400 font-medium">
                                  {res.input.weight}{res.input.weightUnit} | ${res.input.price}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex flex-col">
                                <span className="text-xs font-medium text-gray-600">
                                  {res.internal.lengthIn.toFixed(1)}"×{res.internal.widthIn.toFixed(1)}"×{res.internal.heightIn.toFixed(1)}"
                                </span>
                                <span className="text-[10px] text-gray-400 font-bold">
                                  {res.internal.weightLb.toFixed(2)} lb
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider whitespace-nowrap ${
                                res.sizeTier.includes('Standard') 
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                  : 'bg-orange-50 text-orange-700 border border-orange-100'
                              }`}>
                                {translateSizeTier(res.sizeTier)}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-right">
                              <div className="flex flex-col items-end">
                                <span className="text-sm font-bold text-emerald-600">
                                  {res.symbol}{res.fbaFee.toFixed(2)}
                                </span>
                                {appMode === 'multi-country' && res.exchangeRate && (
                                  <span className="text-[10px] text-emerald-600 font-bold">
                                    ≈ ¥{(res.fbaFee * res.exchangeRate).toFixed(2)}
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-4 text-right">
                              <div className="flex flex-col items-end">
                                <span className="text-sm font-bold text-orange-600">
                                  {res.symbol}{res.peakFbaFee.toFixed(2)}
                                </span>
                                {appMode === 'multi-country' && res.exchangeRate && (
                                  <span className="text-[10px] text-orange-400 font-bold">
                                    ≈ ¥{(res.peakFbaFee * res.exchangeRate).toFixed(2)}
                                  </span>
                                )}
                              </div>
                            </td>
                          </motion.tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="px-8 py-12 border-t border-black/5 mt-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 opacity-40">
            <div className="flex items-center gap-2">
              <Calculator size={14} />
              <span className="text-[10px] font-bold tracking-widest uppercase">FBA Fee Master © 2026</span>
            </div>
            <div className="flex gap-8 text-[10px] font-bold tracking-widest uppercase">
              <a href="#" className="hover:text-emerald-600 transition-colors">Terms</a>
              <a href="#" className="hover:text-emerald-600 transition-colors">Privacy</a>
              <a href="#" className="hover:text-emerald-600 transition-colors">Support</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
