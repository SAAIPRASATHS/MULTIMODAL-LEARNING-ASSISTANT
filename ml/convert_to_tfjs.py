"""
TensorFlow.js Model Conversion Script
Converts Keras .h5 model to TensorFlow.js format for browser use.

Usage:
    python convert_to_tfjs.py --model models/sign_language_model.h5 --output ../public/models/sign_language
"""

import os
import json
import shutil
import argparse
import numpy as np
import tensorflowjs as tfjs
from tensorflow import keras


def convert_model(model_path, output_dir):
    """Convert Keras model to TensorFlow.js format."""
    print(f"Loading model from {model_path}...")
    model = keras.models.load_model(model_path)
    
    # Create output directory
    os.makedirs(output_dir, exist_ok=True)
    
    # Convert to TensorFlow.js
    print(f"Converting to TensorFlow.js format...")
    tfjs.converters.save_keras_model(model, output_dir)
    
    print(f"✅ Model converted successfully!")
    print(f"   Output: {output_dir}")
    
    # Copy class labels
    classes_path = model_path.replace('.h5', '_classes.npy')
    if os.path.exists(classes_path):
        classes = np.load(classes_path, allow_pickle=True).tolist()
        labels_path = os.path.join(output_dir, 'labels.json')
        with open(labels_path, 'w') as f:
            json.dump(classes, f, indent=2)
        print(f"✅ Labels saved to {labels_path}")
    
    # List output files
    print("\n📁 Output files:")
    for f in os.listdir(output_dir):
        size = os.path.getsize(os.path.join(output_dir, f))
        print(f"   {f} ({size / 1024:.1f} KB)")
    
    return True


def verify_conversion(output_dir):
    """Verify the converted model files exist."""
    required_files = ['model.json']
    
    for f in required_files:
        path = os.path.join(output_dir, f)
        if not os.path.exists(path):
            print(f"❌ Missing required file: {f}")
            return False
    
    # Check for weight shards
    weight_files = [f for f in os.listdir(output_dir) if f.endswith('.bin')]
    if not weight_files:
        print("❌ No weight files (.bin) found")
        return False
    
    print(f"✅ Verification passed! Found {len(weight_files)} weight file(s)")
    return True


def main():
    parser = argparse.ArgumentParser(description='Convert Keras model to TensorFlow.js')
    parser.add_argument('--model', type=str, default='./models/sign_language_model.h5',
                        help='Path to Keras model (.h5)')
    parser.add_argument('--output', type=str, default='../public/models/sign_language',
                        help='Output directory for TF.js model')
    
    args = parser.parse_args()
    
    if not os.path.exists(args.model):
        print(f"❌ Error: Model not found: {args.model}")
        print("\nPlease train the model first:")
        print("  python train_model.py")
        return
    
    success = convert_model(args.model, args.output)
    
    if success:
        verify_conversion(args.output)


if __name__ == '__main__':
    main()
