
import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';

export async function GET() {
  try {
    const uploadDir = path.join(process.cwd(), 'public/uploads');
    
    // Ensure the directory exists
    await fs.mkdir(uploadDir, { recursive: true });

    const files = await fs.readdir(uploadDir);
    const imageUrls = files
      .filter(file => /\.(jpg|jpeg|png|gif|webp)$/i.test(file))
      .map(file => `/uploads/${file}`);
      
    return NextResponse.json(imageUrls);
  } catch (error) {
    console.error('Failed to list media files:', error);
    return NextResponse.json({ error: 'Failed to list media files' }, { status: 500 });
  }
}
