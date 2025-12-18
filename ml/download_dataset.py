"""
Download ASL Alphabet Dataset using kagglehub
Run this script to download the dataset automatically.

Usage:
    pip install kagglehub
    python download_dataset.py
"""

import os
import shutil

try:
    import kagglehub
except ImportError:
    print("Installing kagglehub...")
    os.system("pip install kagglehub")
    import kagglehub

def main():
    print("Downloading ASL Alphabet dataset from Kaggle...")
    print("This may take a few minutes depending on your internet speed.\n")
    
    # Download latest version
    path = kagglehub.dataset_download("grassknoted/asl-alphabet")
    
    print(f"\n✅ Dataset downloaded to: {path}")
    
    # Check if the data directory structure is correct
    expected_train_dir = os.path.join(path, "asl_alphabet_train", "asl_alphabet_train")
    local_data_dir = os.path.join(os.path.dirname(__file__), "data", "asl_alphabet_train")
    
    if os.path.exists(expected_train_dir):
        print(f"\n📁 Found training data at: {expected_train_dir}")
        
        # Create local data directory
        os.makedirs(os.path.dirname(local_data_dir), exist_ok=True)
        
        # Create symlink or copy instructions
        print(f"\n📋 Next steps:")
        print(f"   Option 1: Create a symbolic link (recommended):")
        print(f"      mklink /D \"{local_data_dir}\" \"{expected_train_dir}\"")
        print(f"\n   Option 2: Copy the data:")
        print(f"      xcopy /E /I \"{expected_train_dir}\" \"{local_data_dir}\"")
        print(f"\n   Option 3: Update collect_landmarks.py to use the downloaded path:")
        print(f"      python collect_landmarks.py --data_dir \"{expected_train_dir}\"")
    else:
        # Try alternate path structure
        alt_train_dir = os.path.join(path, "asl_alphabet_train")
        if os.path.exists(alt_train_dir):
            print(f"\n📁 Found training data at: {alt_train_dir}")
            print(f"\n📋 Run:")
            print(f"   python collect_landmarks.py --data_dir \"{alt_train_dir}\"")
        else:
            print(f"\n⚠️ Could not find expected directory structure.")
            print(f"   Contents of {path}:")
            for item in os.listdir(path):
                print(f"      - {item}")
    
    return path


if __name__ == "__main__":
    main()
