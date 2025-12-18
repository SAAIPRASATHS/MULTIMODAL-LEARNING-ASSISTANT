"""
Sign Language Model Training Script
Trains a neural network on hand landmark data extracted by collect_landmarks.py

Usage:
    python train_model.py --data landmarks.csv --output models/sign_language_model.h5
    python train_model.py --test-only  # Test existing model
"""

import os
import argparse
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
import tensorflow as tf
from tensorflow import keras
from tensorflow.keras import layers
import matplotlib.pyplot as plt


def load_data(csv_path):
    """Load and preprocess the landmark data."""
    print(f"Loading data from {csv_path}...")
    df = pd.read_csv(csv_path)
    
    # Separate features and labels
    X = df.drop('label', axis=1).values
    y = df['label'].values
    
    # Encode labels
    label_encoder = LabelEncoder()
    y_encoded = label_encoder.fit_transform(y)
    
    # One-hot encode for categorical crossentropy
    num_classes = len(label_encoder.classes_)
    y_onehot = keras.utils.to_categorical(y_encoded, num_classes)
    
    print(f"✅ Loaded {len(X)} samples, {num_classes} classes")
    print(f"   Classes: {list(label_encoder.classes_)}")
    
    return X, y_onehot, label_encoder


def create_model(input_shape, num_classes):
    """
    Create the neural network model.
    
    Architecture:
    - Input: 63 features (21 landmarks × 3 coordinates)
    - Dense(128) + BatchNorm + Dropout
    - Dense(64) + BatchNorm + Dropout
    - Dense(32) + BatchNorm + Dropout
    - Output: num_classes (softmax)
    """
    model = keras.Sequential([
        # Input layer
        layers.Input(shape=input_shape),
        
        # Hidden layer 1
        layers.Dense(128, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.3),
        
        # Hidden layer 2
        layers.Dense(64, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.3),
        
        # Hidden layer 3
        layers.Dense(32, activation='relu'),
        layers.BatchNormalization(),
        layers.Dropout(0.2),
        
        # Output layer
        layers.Dense(num_classes, activation='softmax')
    ])
    
    model.compile(
        optimizer=keras.optimizers.Adam(learning_rate=0.001),
        loss='categorical_crossentropy',
        metrics=['accuracy']
    )
    
    return model


def train_model(X, y, label_encoder, output_path, epochs=50):
    """Train the model and save it."""
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    
    print(f"\nTraining set: {len(X_train)} samples")
    print(f"Test set: {len(X_test)} samples")
    
    # Create model
    input_shape = (X_train.shape[1],)  # 63 features
    num_classes = y_train.shape[1]
    model = create_model(input_shape, num_classes)
    
    print("\nModel Summary:")
    model.summary()
    
    # Callbacks
    callbacks = [
        keras.callbacks.EarlyStopping(
            monitor='val_accuracy',
            patience=10,
            restore_best_weights=True
        ),
        keras.callbacks.ReduceLROnPlateau(
            monitor='val_loss',
            factor=0.5,
            patience=5,
            min_lr=0.0001
        )
    ]
    
    # Train
    print("\n🚀 Training model...")
    history = model.fit(
        X_train, y_train,
        validation_data=(X_test, y_test),
        epochs=epochs,
        batch_size=32,
        callbacks=callbacks,
        verbose=1
    )
    
    # Evaluate
    print("\n📊 Evaluation:")
    loss, accuracy = model.evaluate(X_test, y_test, verbose=0)
    print(f"   Test Loss: {loss:.4f}")
    print(f"   Test Accuracy: {accuracy*100:.2f}%")
    
    # Save model
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    model.save(output_path)
    print(f"\n✅ Model saved to {output_path}")
    
    # Save label classes
    classes_path = output_path.replace('.h5', '_classes.npy')
    np.save(classes_path, label_encoder.classes_)
    print(f"✅ Classes saved to {classes_path}")
    
    # Plot training history
    plot_history(history, output_path.replace('.h5', '_history.png'))
    
    return model, history


def plot_history(history, output_path):
    """Plot and save training history."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 4))
    
    # Accuracy
    ax1.plot(history.history['accuracy'], label='Train')
    ax1.plot(history.history['val_accuracy'], label='Validation')
    ax1.set_title('Model Accuracy')
    ax1.set_xlabel('Epoch')
    ax1.set_ylabel('Accuracy')
    ax1.legend()
    ax1.grid(True)
    
    # Loss
    ax2.plot(history.history['loss'], label='Train')
    ax2.plot(history.history['val_loss'], label='Validation')
    ax2.set_title('Model Loss')
    ax2.set_xlabel('Epoch')
    ax2.set_ylabel('Loss')
    ax2.legend()
    ax2.grid(True)
    
    plt.tight_layout()
    plt.savefig(output_path)
    print(f"✅ Training history plot saved to {output_path}")


def test_model(model_path, data_path):
    """Test an existing model."""
    print(f"Loading model from {model_path}...")
    model = keras.models.load_model(model_path)
    
    classes_path = model_path.replace('.h5', '_classes.npy')
    classes = np.load(classes_path, allow_pickle=True)
    
    X, y, _ = load_data(data_path)
    
    loss, accuracy = model.evaluate(X, y, verbose=0)
    print(f"\n📊 Test Results:")
    print(f"   Loss: {loss:.4f}")
    print(f"   Accuracy: {accuracy*100:.2f}%")
    
    return accuracy > 0.9  # Pass if accuracy > 90%


def main():
    parser = argparse.ArgumentParser(description='Train sign language recognition model')
    parser.add_argument('--data', type=str, default='./landmarks.csv',
                        help='Path to landmarks CSV file')
    parser.add_argument('--output', type=str, default='./models/sign_language_model.h5',
                        help='Output model path')
    parser.add_argument('--epochs', type=int, default=50,
                        help='Number of training epochs')
    parser.add_argument('--test-only', action='store_true',
                        help='Only test existing model')
    
    args = parser.parse_args()
    
    if args.test_only:
        success = test_model(args.output, args.data)
        exit(0 if success else 1)
    
    if not os.path.exists(args.data):
        print(f"❌ Error: Data file not found: {args.data}")
        print("\nPlease run collect_landmarks.py first:")
        print("  python collect_landmarks.py --data_dir ./data/asl_alphabet_train")
        return
    
    X, y, label_encoder = load_data(args.data)
    train_model(X, y, label_encoder, args.output, args.epochs)


if __name__ == '__main__':
    main()
