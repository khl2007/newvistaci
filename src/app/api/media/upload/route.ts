
import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const data = await request.formData();
    const file: File | null = data.get('file') as unknown as File;

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadDir = path.join(process.cwd(), 'public/uploads');
    await mkdir(uploadDir, { recursive: true });
    
    // Sanitize filename to prevent directory traversal
    const sanitizedFilename = path.basename(file.name);
    const filePath = path.join(uploadDir, sanitizedFilename);
    await writeFile(filePath, buffer);
    
    // Return a root-relative URL, which works correctly on the client
    const fileUrl = `/uploads/${sanitizedFilename}`;

    return NextResponse.json({ success: true, url: fileUrl });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ success: false, error: 'Failed to upload file' }, { status: 500 });
  }
}
