'use client';

import React from 'react';

export const BreakpointTest = () => {
    return (
        <div className="p-4">
            <h2 className="text-xl font-bold mb-4">Breakpoint Test</h2>

            {/* Test div that changes background color at different breakpoints */}
            <div className="w-full h-20 bg-red-500 sm:bg-blue-500 md:bg-green-500 lg:bg-yellow-500 customlg:bg-purple-500 custom2xl:bg-pink-500 mb-4 flex items-center justify-center text-white font-bold">
                Responsive Background Test
            </div>

            {/* Test div that changes width at custom breakpoints */}
            <div className="h-10 bg-gray-300 w-32 customlg:w-48 custom2xl:w-64 mb-4 flex items-center justify-center text-black font-bold">
                Width Test
            </div>

            {/* Current screen size indicator */}
            <div className="text-sm">
                <p>Current breakpoint:</p>
                <span className="hidden customxs:inline sm:hidden">
                    customxs (415px+)
                </span>
                <span className="hidden customsm:inline md:hidden">
                    customsm (540px+)
                </span>
                <span className="hidden custom:inline custommd:hidden">
                    custom (700px+)
                </span>
                <span className="hidden custommd:inline lg:hidden">
                    custommd (900px+)
                </span>
                <span className="hidden customlg:inline customxl:hidden">
                    customlg (1200px+)
                </span>
                <span className="hidden customxl:inline custom2xl:hidden">
                    customxl (1400px+)
                </span>
                <span className="hidden custom2xl:inline custom3xl:hidden">
                    custom2xl (1600px+)
                </span>
                <span className="hidden custom3xl:inline">
                    custom3xl (1800px+)
                </span>
            </div>
        </div>
    );
};
