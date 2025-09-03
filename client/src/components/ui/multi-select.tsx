import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronDown, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MultiSelectProps {
  options: { value: string; label: string }[];
  selectedValues: string[];
  onSelectionChange: (values: string[]) => void;
  onCreateCategory?: (categoryLabel: string) => void;
  placeholder?: string;
  className?: string;
  error?: string;
}

export function MultiSelect({
  options,
  selectedValues,
  onSelectionChange,
  onCreateCategory,
  placeholder = "Select categories...",
  className = "",
  error
}: MultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = options.filter(option =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !selectedValues.includes(option.value)
  );

  const handleOptionSelect = (value: string) => {
    if (!selectedValues.includes(value)) {
      onSelectionChange([...selectedValues, value]);
    }
    setSearchTerm("");
    inputRef.current?.focus();
  };

  const handleOptionRemove = (value: string) => {
    onSelectionChange(selectedValues.filter(v => v !== value));
  };

  const handleCreateCategory = (label: string) => {
    const value = label.toLowerCase().replace(/\s+/g, '-');
    if (onCreateCategory) {
      onCreateCategory(label);
    }
    handleOptionSelect(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && searchTerm === "" && selectedValues.length > 0) {
      handleOptionRemove(selectedValues[selectedValues.length - 1]);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredOptions.length > 0) {
        handleOptionSelect(filteredOptions[0].value);
      } else if (searchTerm.trim() && onCreateCategory) {
        handleCreateCategory(searchTerm.trim());
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setSearchTerm("");
    }
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <div
        className={`flex flex-wrap gap-1 min-h-[40px] p-2 border rounded-md bg-background cursor-text ${
          error ? "border-destructive" : "border-border"
        } ${isOpen ? "ring-2 ring-ring" : ""}`}
        onClick={() => {
          setIsOpen(true);
          inputRef.current?.focus();
        }}
        data-testid="multi-select-container"
      >
        <AnimatePresence>
          {selectedValues.map((value) => {
            const option = options.find(opt => opt.value === value);
            return (
              <motion.div
                key={value}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded text-sm"
                data-testid={`selected-tag-${value}`}
              >
                <span>{option?.label || value}</span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOptionRemove(value);
                  }}
                  className="hover:bg-primary/20 rounded-sm p-0.5"
                  data-testid={`remove-tag-${value}`}
                >
                  <X className="w-3 h-3" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
        
        <div className="flex items-center flex-1 min-w-[120px]">
          <input
            ref={inputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsOpen(true)}
            placeholder={selectedValues.length === 0 ? placeholder : ""}
            className="flex-1 bg-transparent border-none outline-none text-sm"
            data-testid="multi-select-input"
          />
          <ChevronDown
            className={`w-4 h-4 text-muted-foreground transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 w-full mt-1 bg-popover border border-border rounded-md shadow-lg max-h-60 overflow-auto"
            data-testid="multi-select-dropdown"
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleOptionSelect(option.value)}
                  className="w-full px-3 py-2 text-left text-sm hover:bg-muted transition-colors flex items-center justify-between"
                  data-testid={`option-${option.value}`}
                >
                  <span>{option.label}</span>
                  {selectedValues.includes(option.value) && (
                    <Check className="w-4 h-4 text-primary" />
                  )}
                </button>
              ))
            ) : (
              <div>
                {searchTerm.trim() && onCreateCategory ? (
                  <button
                    type="button"
                    onClick={() => handleCreateCategory(searchTerm.trim())}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-muted transition-colors text-primary"
                    data-testid="create-category-option"
                  >
                    Create "{searchTerm.trim()}"
                  </button>
                ) : (
                  <div className="px-3 py-2 text-sm text-muted-foreground">
                    {searchTerm ? `No results for "${searchTerm}"` : "No more options available"}
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {error && (
        <p className="mt-1 text-sm text-destructive" data-testid="multi-select-error">
          {error}
        </p>
      )}
    </div>
  );
}