"""
Simple model conversion script using TensorFlow SavedModel format
"""
import os
import json
import numpy as np
from tensorflow import keras

def convert_model(model_path, output_dir):
    print(f"Loading model from {model_path}...")
    model = keras.models.load_model(model_path)
    
    # Create output directory
    os.makedirs(output_dir, exist_ok=True)
    
    # Save as SavedModel format first
    saved_model_path = os.path.join(output_dir, 'saved_model')
    model.save(saved_model_path, save_format='tf')
    print(f"✅ Saved model to {saved_model_path}")
    
    # Copy class labels
    classes_path = model_path.replace('.h5', '_classes.npy')
    if os.path.exists(classes_path):
        classes = np.load(classes_path, allow_pickle=True).tolist()
        labels_path = os.path.join(output_dir, 'labels.json')
        with open(labels_path, 'w') as f:
            json.dump(classes, f, indent=2)
        print(f"✅ Labels saved to {labels_path}")
    
    print("\n📋 To convert to TensorFlow.js, run:")
    print(f"   tensorflowjs_converter --input_format=tf_saved_model {saved_model_path} {output_dir}/tfjs")

if __name__ == '__main__':
    convert_model('./models/sign_language_model.h5', '../public/models/sign_language')
