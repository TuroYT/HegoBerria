import React, { useState, useEffect } from "react";
import logo from "../assets/logo.png";
import AuthButton from "./AuthButton";
import { useKiosk } from "../contexts/KioskContext";

const Header: React.FC = () => {
    const { isKioskMode } = useKiosk();
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        if (!isKioskMode) return;

        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);

        return () => clearInterval(timer);
    }, [isKioskMode]);
    return (
        <header className={`bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-xl ${
            isKioskMode 
              ? 'fixed top-0 left-0 right-0 z-50 kiosk-no-motion kiosk-hover-silent'
              : 'relative'
        }`}>
          
            {!isKioskMode && (
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-white rounded-full blur-3xl transform translate-x-24 -translate-y-24"></div>
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-white rounded-full blur-2xl transform -translate-x-16 translate-y-16"></div>
                </div>
            )}

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
                <div className="flex -col lg:flex-row items-center justify-between gap-6">
                    {/* Logo et titre */}
                    <div className="flex items-center gap-4 text-center lg:text-left">
                        <div className="flex-shrink-0">
                            <div className="w-12 h-12 lg:w-16 lg:h-16 bg-white rounded-full flex items-center justify-center shadow-lg overflow-hidden">
                                <img
                                    src={logo}
                                    alt="HegoBerria Logo"
                                    loading="lazy"
                                    decoding="async"
                                    className="w-12 h-12 lg:w-16 lg:h-16 rounded-full object-cover"
                                />
                            </div>
                        </div>
                        <div>
                            <h1 className="text-2xl lg:text-4xl font-bold tracking-tight">HegoBerria</h1>
                            <p className="text-sm lg:text-base text-orange-100 mt-1 font-medium">
                                Association Étudiante IUT Informatique - UPPA
                            </p>
                        </div>
                    </div>

                    {/* Time and Auth section */}
                    {!isKioskMode ? (
                        <div className="flex flex-col items-center lg:items-end gap-4">
                            <AuthButton />
                        </div>
                    ) : (
                        <div className="text-right">
                            <h1 className="text-4xl lg:text-6xl font-bold">
                                {currentTime.toLocaleTimeString('fr-FR', { hour12: false })}
                            </h1>
                        </div>
                    )}
                </div>
            </div>

            {/* Bordure décorative en bas */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-300 via-yellow-200 to-orange-300"></div>
        </header>
    );
};

export default Header;
