import { useEffect, useRef, useState } from 'react';
import { RAJKOT_LOCALITIES } from '../app/categories.js';

/**
 * Searchable & responsive Rajkot locality selector with "Other" free-text entry.
 *
 * Props:
 * - value: current locality string
 * - onChange: callback(nextLocalityString)
 * - error: validation error message
 * - required: boolean
 */
export default function LocalitySelect({ value = '', onChange, error, required = false }) {
  // Determine if initial value is in known list or is custom "Other"
  const isKnown = RAJKOT_LOCALITIES.includes(value);
  const initialMode = !value || isKnown ? (value || '') : 'Other';

  const [selectedOption, setSelectedOption] = useState(initialMode);
  const [customText, setCustomText] = useState(isKnown ? '' : value);
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  // Sync when value changes externally (e.g., loaded asynchronously in EditListingPage)
  useEffect(() => {
    if (value) {
      if (RAJKOT_LOCALITIES.includes(value)) {
        setSelectedOption(value);
        setCustomText('');
      } else {
        setSelectedOption('Other');
        setCustomText(value);
      }
    }
  }, [value]);

  // Click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter options based on user search
  const filteredOptions = RAJKOT_LOCALITIES.filter((loc) =>
    loc.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  const handleSelectOption = (loc) => {
    setSelectedOption(loc);
    setIsOpen(false);
    setSearchQuery('');
    if (loc === 'Other') {
      onChange(customText.trim());
    } else {
      onChange(loc);
    }
  };

  const handleCustomChange = (e) => {
    const nextVal = e.target.value;
    setCustomText(nextVal);
    onChange(nextVal);
  };

  const toggleDropdown = () => {
    const nextState = !isOpen;
    setIsOpen(nextState);
    if (nextState) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-navy-900">
        Locality / Area in Rajkot {required && <span className="text-danger-600">*</span>}
      </label>

      {/* Select Box / Trigger */}
      <div ref={containerRef} className="relative">
        <button
          type="button"
          onClick={toggleDropdown}
          className={`flex w-full items-center justify-between rounded-xl border bg-white px-3.5 py-2.5 text-sm text-left shadow-sm transition-all cursor-pointer ${
            error
              ? 'border-danger-600 focus:border-danger-600 focus:ring-2 focus:ring-danger-600/20'
              : 'border-slate-300 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20'
          }`}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          <span className={selectedOption ? 'text-navy-900 font-medium' : 'text-slate-400'}>
            {selectedOption ? (
              selectedOption === 'Other' ? (
                'Other (Custom Area)'
              ) : (
                `📍 ${selectedOption}`
              )
            ) : (
              'Select Rajkot Locality...'
            )}
          </span>
          <span className="text-xs text-slate-400 ml-2">▼</span>
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div className="absolute z-50 mt-1.5 w-full rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
            {/* Search filter input */}
            <div className="mb-2 px-1">
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Rajkot area (e.g. Kalawad, Mavdi)..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-navy-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:bg-white"
              />
            </div>

            {/* Localities List */}
            <div className="max-h-56 overflow-y-auto space-y-0.5 scrollbar-thin">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((loc) => {
                  const isCurrent = selectedOption === loc;
                  return (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => handleSelectOption(loc)}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-left transition cursor-pointer ${
                        isCurrent
                          ? 'bg-teal-50 text-teal-800 font-bold'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-navy-900'
                      }`}
                    >
                      <span>{loc}</span>
                      {isCurrent && <span className="text-teal-600 font-bold">✓</span>}
                    </button>
                  );
                })
              ) : (
                <div className="py-2.5 px-3 text-center text-xs text-slate-400">
                  No matching Rajkot area found
                </div>
              )}

              {/* "Other" Option always accessible */}
              <div className="border-t border-slate-100 pt-1 mt-1">
                <button
                  type="button"
                  onClick={() => handleSelectOption('Other')}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold text-left transition cursor-pointer ${
                    selectedOption === 'Other'
                      ? 'bg-teal-50 text-teal-800'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
                  }`}
                >
                  <span>✏️ Other (Enter custom locality)</span>
                  {selectedOption === 'Other' && <span className="text-teal-600 font-bold">✓</span>}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* If "Other" is selected, show custom text input */}
      {selectedOption === 'Other' && (
        <div className="pt-1.5 animate-fadeIn">
          <input
            type="text"
            value={customText}
            onChange={handleCustomChange}
            placeholder="Enter specific area / landmark in Rajkot..."
            className={`block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 shadow-sm ${
              error ? 'border-danger-600' : 'border-slate-300'
            }`}
            autoFocus
          />
          <p className="mt-1 text-xs text-slate-500">
            Specify the neighborhood or society name in Rajkot.
          </p>
        </div>
      )}

      {error && <p className="text-xs font-medium text-danger-600">{error}</p>}
    </div>
  );
}
