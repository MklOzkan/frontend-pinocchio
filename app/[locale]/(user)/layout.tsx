"use client";
import React from 'react';
import { PublicLayoutComponent } from '@/component/layout-components/public-layout-component/PublicLayoutComponent';


type Props = Readonly<{
    children: React.ReactNode;
}>;

export default function layout({ children }: Props) {

    return (
            <PublicLayoutComponent>{children}</PublicLayoutComponent>
    );
    
        
}
