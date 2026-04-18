// app/api/logo/route.ts
import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
    try {
        // ✅ Get logo file from public directory
        const logoPath = path.join(process.cwd(), 'public/assets/images/logo.png');
        
        if (!fs.existsSync(logoPath)) {
            return new NextResponse('Logo not found', { status: 404 });
        }

        // ✅ Read the logo file
        const logoBuffer = fs.readFileSync(logoPath);
        
        // ✅ Return logo with proper headers
        return new NextResponse(logoBuffer, {
            status: 200,
            headers: {
                'Content-Type': 'image/png',
                'Cache-Control': 'public, max-age=31536000', // Cache for 1 year
                'Access-Control-Allow-Origin': '*', // Allow CORS
            },
        });
    } catch (error) {
        console.error('Error serving logo:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}