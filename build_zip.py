import zipfile
import os

# List of files required for the Chrome Extension
EXTENSION_FILES = [
    'manifest.json',
    'popup.html',
    'popup.js',
    'content.js',
]

OUTPUT_FILENAME = 'ai_studio_setter.zip'

def create_zip():
    """Compresses the extension files into a ZIP archive."""
    print(f"Starting to create {OUTPUT_FILENAME}...")
    
    try:
        with zipfile.ZipFile(OUTPUT_FILENAME, 'w', zipfile.ZIP_DEFLATED) as zipf:
            count = 0
            for file in EXTENSION_FILES:
                if os.path.exists(file):
                    zipf.write(file)
                    print(f"  [+] Added: {file}")
                    count += 1
                else:
                    print(f"  [!] Warning: {file} not found, skipping.")
            
        print(f"\nSuccessfully created {OUTPUT_FILENAME} with {count} files.")
        print(f"File path: {os.path.abspath(OUTPUT_FILENAME)}")
        
    except Exception as e:
        print(f"\nAn error occurred: {e}")

if __name__ == "__main__":
    create_zip()
