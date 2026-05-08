import zipfile
import os

# List of files required for the Chrome Extension
EXTENSION_FILES = [
    'manifest.json',
    'popup.html',
    'popup.js',
    'content.js',
    'default_setting.json',
    'translate.json',
    'HOW_TO_USE'
]

OUTPUT_FILENAME = 'ai_studio_setter.zip'

def create_zip():
    """Compresses the extension files into a ZIP archive."""
    print(f"Starting to create {OUTPUT_FILENAME}...")
    
    try:
        with zipfile.ZipFile(OUTPUT_FILENAME, 'w', zipfile.ZIP_DEFLATED) as zipf:
            count = 0
            for item in EXTENSION_FILES:
                if os.path.exists(item):
                    if os.path.isdir(item):
                        # Handle directory
                        for root, dirs, files in os.walk(item):
                            for file in files:
                                file_path = os.path.join(root, file)
                                zipf.write(file_path, os.path.relpath(file_path, '.'))
                                print(f"  [+] Added (Dir): {file_path}")
                                count += 1
                    else:
                        # Handle file
                        zipf.write(item)
                        print(f"  [+] Added: {item}")
                        count += 1
                else:
                    print(f"  [!] Warning: {item} not found, skipping.")
            
        print(f"\nSuccessfully created {OUTPUT_FILENAME} with {count} files.")
        print(f"File path: {os.path.abspath(OUTPUT_FILENAME)}")
        
    except Exception as e:
        print(f"\nAn error occurred: {e}")

if __name__ == "__main__":
    create_zip()
