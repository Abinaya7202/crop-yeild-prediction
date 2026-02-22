import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const Dashboard = () => {
    const [showSidebar, setShowSidebar] = useState(false);

    return (
        <div className="d-flex" style={{ backgroundColor: '#f1f8e9', minHeight: '100vh', position: 'relative' }}>
            {/* Sidebar Container */}
            <div className={`sidebar-wrapper ${showSidebar ? 'show' : ''}`}>
                <Sidebar isOpen={showSidebar} onClose={() => setShowSidebar(false)} />
            </div>

            {/* Main Content Area */}
            <div className="flex-grow-1 p-0 p-md-4 main-content-wrapper" style={{ overflowY: 'auto', height: '100vh' }}>
                <Outlet context={{ toggleSidebar: () => setShowSidebar(!showSidebar) }} />
            </div>

            <style>{`
                .sidebar-wrapper {
                    transition: all 0.3s ease;
                    scrollbar-width: none;
                    -ms-overflow-style: none;
                }
                
                .sidebar-wrapper::-webkit-scrollbar {
                    display: none;
                }

                .sidebar-container {
                    scrollbar-width: none;
                    -ms-overflow-style: none;
                }

                .sidebar-container::-webkit-scrollbar {
                    display: none;
                }

                @media (max-width: 767.98px) {
                    .sidebar-wrapper {
                        position: fixed;
                        top: 0;
                        left: -280px;
                        height: 100vh;
                        z-index: 1045;
                    }
                    .sidebar-wrapper.show {
                        left: 0;
                    }
                }

                .main-content-wrapper {
                   width: 100%;
                   scrollbar-width: none; /* Firefox */
                   -ms-overflow-style: none; /* IE and Edge */
                }

                .main-content-wrapper::-webkit-scrollbar {
                    display: none; /* Chrome, Safari and Opera */
                }
            `}</style>
        </div>
    );
};

export default Dashboard;
