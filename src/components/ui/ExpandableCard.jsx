import { useState } from "react";

export default function ExpandableCard({ title, children }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      {/* Container Normal */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 flex flex-col h-full relative group">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-gray-800">{title}</h3>
          <button onClick={() => setIsExpanded(true)} className="text-gray-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 rounded-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"></path></svg>
          </button>
        </div>
        <div className="flex-1 min-h-[250px]">{children}</div>
      </div>

      {/* Modal Expandido */}
      {isExpanded && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[100] p-8">
          <div className="bg-white rounded-xl shadow-2xl w-full h-full max-w-6xl max-h-[90vh] flex flex-col p-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800">{title}</h3>
              <button onClick={() => setIsExpanded(false)} className="text-gray-500 hover:text-red-500 p-2 bg-gray-100 rounded-full hover:bg-red-100 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>
            <div className="dashboard-expanded-content flex-1 w-full h-full overflow-auto">{children}</div>
          </div>
        </div>
      )}
    </>
  );
}