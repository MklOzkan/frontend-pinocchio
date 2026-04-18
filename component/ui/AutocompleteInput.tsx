import React, { useState, useRef, useEffect } from 'react';

interface AutocompleteOption {
    value: string;
    label: string;
    data?: any;
}

interface AutocompleteInputProps {
    id: string;
    name: string;
    value: string;
    onChange: (value: string, data?: any) => void;
    onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
    options: AutocompleteOption[];
    isLoading?: boolean;
    error?: string;
    minChars?: number;
    noResultsText?: string;
    // Pagination props
    hasMore?: boolean;
    onLoadMore?: () => void;
    isLoadingMore?: boolean;
    // Translation texts
    loadingText?: string;
    showMoreText?: string;
    loadMoreText?: string;
    // Show all items without pagination
    showAll?: boolean;
    // Filter loaded options locally based on the current input value
    filterOptions?: boolean;
}

export default function AutocompleteInput({
    id,
    name,
    value,
    onChange,
    onBlur,
    placeholder,
    className,
    disabled,
    options,
    isLoading,
    error,
    minChars = 2,
    noResultsText = 'No results found',
    hasMore = false,
    onLoadMore,
    isLoadingMore = false,
    loadingText = 'Loading...',
    showMoreText = 'Show more',
    loadMoreText = 'Load more',
    showAll = false,
    filterOptions = false
}: AutocompleteInputProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);
    const [visibleCount, setVisibleCount] = useState(10);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const normalizedValue = value.trim().toLocaleLowerCase();
    const filteredOptions =
        filterOptions && normalizedValue.length > 0
            ? options.filter((option) => {
                  const optionLabel = option.label.toLocaleLowerCase();
                  const optionValue = option.value.toLocaleLowerCase();

                  return (
                      optionLabel.includes(normalizedValue) ||
                      optionValue.includes(normalizedValue)
                  );
              })
            : options;

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Reset visible count only when search query changes (not when loading more)
    useEffect(() => {
        setVisibleCount(10);
    }, [value]);

    useEffect(() => {
        if (highlightedIndex >= filteredOptions.length) {
            setHighlightedIndex(-1);
        }
    }, [filteredOptions.length, highlightedIndex]);

    // Handle input change
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;
        onChange(newValue);
        setIsOpen(newValue.length >= minChars);
        setHighlightedIndex(-1);
        setVisibleCount(10);
    };

    // Handle option selection
    const handleOptionClick = (option: AutocompleteOption) => {
        onChange(option.value, option.data);
        setIsOpen(false);
        setHighlightedIndex(-1);
    };

    // Handle keyboard navigation
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!isOpen) {
            if (e.key === 'ArrowDown' && value.length >= minChars) {
                setIsOpen(true);
            }
            return;
        }

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setHighlightedIndex((prev) =>
                    prev < filteredOptions.length - 1 ? prev + 1 : prev
                );
                break;
            case 'ArrowUp':
                e.preventDefault();
                setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : -1));
                break;
            case 'Enter':
                e.preventDefault();
                if (
                    highlightedIndex >= 0 &&
                    highlightedIndex < filteredOptions.length
                ) {
                    handleOptionClick(filteredOptions[highlightedIndex]);
                }
                break;
            case 'Escape':
                setIsOpen(false);
                setHighlightedIndex(-1);
                break;
        }
    };

    const showDropdown =
        isOpen &&
        value.length >= minChars &&
        (filteredOptions.length > 0 ||
            isLoading ||
            (filterOptions && options.length > 0));

    // If showAll is true, display all options without pagination
    const visibleOptions = showAll
        ? filteredOptions
        : filteredOptions.slice(0, visibleCount);
    const hasMoreLocal = showAll
        ? false
        : filteredOptions.length > visibleCount;

    return (
        <div ref={containerRef} className="relative">
            <input
                ref={inputRef}
                type="text"
                id={id}
                name={name}
                value={value}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                onFocus={() => {
                    if (value.length >= minChars) {
                        setIsOpen(true);
                    }
                }}
                onBlur={onBlur}
                placeholder={placeholder}
                disabled={disabled}
                className={className}
                autoComplete="off"
            />

            {/* Dropdown */}
            {showDropdown && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                    {isLoading ? (
                        <div className="px-4 py-3 text-sm text-gray-500">
                            {loadingText}
                        </div>
                    ) : filteredOptions.length === 0 ? (
                        <div className="px-4 py-3 text-sm text-gray-500">
                            {noResultsText}
                        </div>
                    ) : (
                        <>
                            {visibleOptions.map((option, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => handleOptionClick(option)}
                                    className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition-colors cursor-pointer ${
                                        index === highlightedIndex
                                            ? 'bg-gray-100'
                                            : ''
                                    } ${index === 0 ? 'rounded-t-lg' : ''}`}
                                    onMouseEnter={() =>
                                        setHighlightedIndex(index)
                                    }
                                >
                                    {option.label}
                                </button>
                            ))}
                            {(hasMore || hasMoreLocal) && (
                                <button
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        // If we have more local items to show
                                        if (hasMoreLocal) {
                                            setVisibleCount(
                                                (prev) => prev + 10
                                            );
                                        }
                                        // If we need to fetch more from backend
                                        else if (
                                            hasMore &&
                                            onLoadMore &&
                                            !isLoadingMore
                                        ) {
                                            onLoadMore();
                                        }
                                    }}
                                    disabled={isLoadingMore}
                                    className="w-full text-center px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer border-t border-gray-200 rounded-b-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isLoadingMore
                                        ? loadingText
                                        : hasMoreLocal
                                          ? `${showMoreText} (${filteredOptions.length - visibleCount})`
                                          : loadMoreText}
                                </button>
                            )}
                        </>
                    )}
                </div>
            )}

            {/* Error message */}
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
}
