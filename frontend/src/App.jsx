import React, { useState } from 'react';

export default function App() {
  const [inputData, setInputData] = useState('');
  const [response, setResponse] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Helper for evaluators to quickly test without typing
  const loadExample = () => {
    setInputData('[\n  "A->B", "A->C", "B->D", "C->E", "E->F",\n  "X->Y", "Y->Z", "Z->X",\n  "P->Q", "Q->R",\n  "G->H", "G->H", "G->I",\n  "hello", "1->2", "A->"\n]');
    setError('');
  };

  const handleSubmit = async () => {
    setError('');
    setResponse(null);
    
    if (!inputData.trim()) {
      setError('Please enter some data or click "Load Example" before submitting.');
      return;
    }

    setLoading(true);

    try {
      const parsedData = JSON.parse(inputData);
      
      if (!Array.isArray(parsedData)) {
          throw new Error("Input must be a valid JSON array.");
      }

      // IMPORTANT: Replace this with your Vercel URL before final deployment
      const res = await fetch('http://localhost:3000/bfhl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: parsedData }),
      });

      if (!res.ok) throw new Error(`API Error: ${res.statusText}`);
      
      const json = await res.json();
      setResponse(json);

    } catch (err) {
      setError(err.message.includes('JSON') 
        ? "Invalid JSON format. Make sure it is an array like: [\"A->B\", \"C->D\"]" 
        : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8 font-sans text-slate-800 selection:bg-indigo-200">
      <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        
        {/* Header Section */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-8 py-6">
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Data Hierarchy <span className="text-indigo-400">Analyzer</span>
          </h1>
          <p className="text-slate-400 mt-2 text-sm">
            Directed Acyclic Graph (DAG) Processor & Cycle Detector
          </p>
        </div>
        
        <div className="p-8">
          {/* Input Section */}
          <div className="mb-6">
            <div className="flex justify-between items-end mb-2">
              <label className="block text-sm font-semibold text-slate-700">
                Enter Nodes Array (JSON)
              </label>
              <button 
                onClick={loadExample}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline transition-all"
              >
                + Load Example Data
              </button>
            </div>
            <textarea
              className="w-full h-40 p-4 border border-slate-300 rounded-xl font-mono text-sm bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all shadow-inner"
              placeholder='[\n  "A->B",\n  "A->C",\n  "B->D"\n]'
              value={inputData}
              onChange={(e) => setInputData(e.target.value)}
              spellCheck="false"
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            className={`w-full flex justify-center items-center font-bold py-3.5 px-4 rounded-xl text-white transition-all duration-200 shadow-md ${
              loading 
                ? 'bg-indigo-400 cursor-not-allowed' 
                : 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 hover:shadow-lg hover:-translate-y-0.5'
            }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing Graph...
              </>
            ) : 'Analyze Nodes'}
          </button>

          {/* Error Message */}
          {error && (
            <div className="mt-6 flex items-center p-4 bg-red-50 text-red-700 rounded-xl border border-red-200">
              <svg className="w-5 h-5 mr-3 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <p className="font-medium text-sm">{error}</p>
            </div>
          )}

          {/* Results Section */}
          {response && (
            <div className="mt-10 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-indigo-300 transition-colors">
                  <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500"></div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Total Trees</p>
                  <p className="text-4xl font-black text-slate-800">{response.summary.total_trees}</p>
                </div>
                
                <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-amber-300 transition-colors">
                  <div className="absolute top-0 left-0 w-1 h-full bg-amber-500"></div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Total Cycles</p>
                  <p className="text-4xl font-black text-slate-800">{response.summary.total_cycles}</p>
                </div>
                
                <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-emerald-300 transition-colors">
                  <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">Largest Root</p>
                  <p className="text-4xl font-black text-slate-800">{response.summary.largest_tree_root || "-"}</p>
                </div>
              </div>

              {/* Data Arrays (Invalid & Duplicates) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                 <div className="p-5 border border-slate-200 rounded-2xl bg-slate-50">
                    <h4 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-red-500"></span> Invalid Entries
                    </h4>
                    {response.invalid_entries.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {response.invalid_entries.map((item, idx) => (
                          <span key={idx} className="bg-white border border-red-200 text-red-700 text-xs font-mono px-2.5 py-1 rounded-md shadow-sm">{item}</span>
                        ))}
                      </div>
                    ) : <p className="text-sm text-slate-400 italic">No invalid entries detected.</p>}
                 </div>
                 
                 <div className="p-5 border border-slate-200 rounded-2xl bg-slate-50">
                    <h4 className="font-bold text-slate-700 mb-3 flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-amber-500"></span> Duplicate Edges
                    </h4>
                    {response.duplicate_edges.length > 0 ? (
                       <div className="flex flex-wrap gap-2">
                        {response.duplicate_edges.map((item, idx) => (
                          <span key={idx} className="bg-white border border-amber-200 text-amber-700 text-xs font-mono px-2.5 py-1 rounded-md shadow-sm">{item}</span>
                        ))}
                      </div>
                    ) : <p className="text-sm text-slate-400 italic">No duplicate edges detected.</p>}
                 </div>
              </div>

              {/* Hierarchies Grid */}
              <div>
                <h3 className="text-xl font-extrabold mb-4 text-slate-800 border-b border-slate-200 pb-2">Constructed Hierarchies</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {response.hierarchies.map((h, i) => (
                    <div key={i} className="flex flex-col border border-slate-200 rounded-2xl shadow-sm bg-white overflow-hidden">
                      {/* Card Header */}
                      <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                         <div className="flex items-center gap-3">
                           <div className="h-8 w-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-black text-lg">
                             {h.root}
                           </div>
                           <span className="font-semibold text-slate-700">Root Node</span>
                         </div>
                         {h.has_cycle ? (
                          <span className="px-3 py-1 bg-red-100 text-red-700 border border-red-200 text-xs font-bold rounded-full shadow-sm">Cycle Detected</span>
                        ) : (
                          <span className="px-3 py-1 bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold rounded-full shadow-sm">Depth: {h.depth}</span>
                        )}
                      </div>
                      
                      {/* Card Body - Terminal Code Block */}
                      <div className="p-5 bg-slate-900 flex-grow relative group">
                        <div className="absolute top-2 right-3 text-slate-600 text-xs font-mono select-none">JSON</div>
                        <pre className="text-sm overflow-x-auto text-emerald-400 font-mono leading-relaxed custom-scrollbar">
                          {JSON.stringify(h.tree, null, 2)}
                        </pre>
                      </div>
                    </div>
                  ))}
                  
                  {response.hierarchies.length === 0 && (
                    <div className="col-span-full p-8 text-center border-2 border-dashed border-slate-200 rounded-2xl text-slate-500">
                      No valid hierarchies could be constructed from the input.
                    </div>
                  )}
                </div>
              </div>

              {/* API Credentials Footer */}
              <div className="mt-8 pt-6 border-t border-slate-200 text-center flex flex-col sm:flex-row justify-center gap-4 text-xs font-mono text-slate-400">
                <span>User: {response.user_id}</span>
                <span className="hidden sm:inline">•</span>
                <span>Roll: {response.college_roll_number}</span>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
}