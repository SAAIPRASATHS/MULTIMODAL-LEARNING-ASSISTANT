"""
Landmark Collection Script for Sign Language Recognition
Uses MediaPipe Hands to extract 21 hand landmarks from images.

Usage:
    python collect_landmarks.py --data_dir ./data/asl_alphabet_train --output landmarks.csv
"""

import os
import cv2
import mediapipe as mp
import pandas as pd
import numpy as np
from tqdm import tqdm
import argparse


def extract_landmarks(image_path, hands):
    """
    Extract hand landmarks from an image using MediaPipe.
    
    Args:
        image_path: Path to the image file
        hands: MediaPipe Hands object
        
    Returns:
        List of 63 values (21 landmarks × 3 coordinates) or None if no hand detected
    """
    # Read image
    image = cv2.imread(image_path)
    if image is None:
        return None
    
    # Convert BGR to RGB
    image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    
    # Process the image
    results = hands.process(image_rgb)
    
    if not results.multi_hand_landmarks:
        return None
    
    # Get first hand's landmarks
    hand_landmarks = results.multi_hand_landmarks[0]
    
    # Extract x, y, z for all 21 landmarks
    landmarks = []
    for landmark in hand_landmarks.landmark:
        landmarks.extend([landmark.x, landmark.y, landmark.z])
    
    return landmarks


def collect_dataset(data_dir, output_path):
    """
    Process all images in the dataset and extract landmarks.
    
    Expected directory structure:
    data_dir/
        A/
            IMG_001.jpg
            IMG_002.jpg
            ...
        B/
            ...
        ...
    """
    # Initialize MediaPipe Hands
    mp_hands = mp.solutions.hands
    hands = mp_hands.Hands(
        static_image_mode=True,
        max_num_hands=1,
        min_detection_confidence=0.5
    )
    
    # Column names for DataFrame
    columns = []
    for i in range(21):
        columns.extend([f'x{i}', f'y{i}', f'z{i}'])
    columns.append('label')
    
    all_data = []
    
    # Get all class directories
    classes = sorted([d for d in os.listdir(data_dir) 
                     if os.path.isdir(os.path.join(data_dir, d))])
    
    print(f"Found {len(classes)} classes: {classes}")
    
    for class_name in classes:
        class_dir = os.path.join(data_dir, class_name)
        images = [f for f in os.listdir(class_dir) 
                  if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
        
        print(f"\nProcessing class '{class_name}' ({len(images)} images)...")
        
        for img_name in tqdm(images, desc=class_name):
            img_path = os.path.join(class_dir, img_name)
            landmarks = extract_landmarks(img_path, hands)
            
            if landmarks is not None:
                landmarks.append(class_name)
                all_data.append(landmarks)
    
    hands.close()
    
    # Create DataFrame and save
    df = pd.DataFrame(all_data, columns=columns)
    df.to_csv(output_path, index=False)
    
    print(f"\n✅ Saved {len(df)} samples to {output_path}")
    print(f"   Classes: {df['label'].nunique()}")
    print(f"   Samples per class:")
    print(df['label'].value_counts().to_string())
    
    return df


def main():
    parser = argparse.ArgumentParser(description='Extract hand landmarks from ASL images')
    parser.add_argument('--data_dir', type=str, default='./data/asl_alphabet_train',
                        help='Path to training data directory')
    parser.add_argument('--output', type=str, default='./landmarks.csv',
                        help='Output CSV file path')
    
    args = parser.parse_args()
    
    if not os.path.exists(args.data_dir):
        print(f"❌ Error: Data directory not found: {args.data_dir}")
        print("\nPlease download the ASL Alphabet dataset from:")
        print("https://www.kaggle.com/datasets/grassknoted/asl-alphabet")
        print(f"\nThen extract it to: {args.data_dir}")
        return
    
    collect_dataset(args.data_dir, args.output)


if __name__ == '__main__':
    main()
