# Sign Language Model Training Pipeline

This directory contains Python scripts for training a custom sign language recognition model using MediaPipe and TensorFlow.

## Prerequisites

- Python 3.8 or higher
- pip (Python package manager)
- GPU recommended for faster training (optional)

## Setup

1. **Install dependencies:**
   ```bash
   cd ml
   pip install -r requirements.txt
   ```

2. **Download the ASL Alphabet Dataset:**
   - Go to [Kaggle ASL Alphabet Dataset](https://www.kaggle.com/datasets/grassknoted/asl-alphabet)
   - Download and extract to `ml/data/asl_alphabet_train/`
   
   Expected structure:
   ```
   ml/data/asl_alphabet_train/
   ├── A/
   │   ├── A1.jpg
   │   ├── A2.jpg
   │   └── ...
   ├── B/
   │   └── ...
   └── Z/
       └── ...
   ```

## Training Steps

### Step 1: Extract Hand Landmarks

```bash
python collect_landmarks.py --data_dir ./data/asl_alphabet_train --output ./landmarks.csv
```

This uses MediaPipe Hands to extract 21 hand landmarks (63 features) from each image.

**Output:** `landmarks.csv` containing landmark coordinates and labels.

### Step 2: Train the Model

```bash
python train_model.py --data ./landmarks.csv --output ./models/sign_language_model.h5 --epochs 50
```

This trains a neural network classifier on the landmark data.

**Output:**
- `models/sign_language_model.h5` - Trained Keras model
- `models/sign_language_model_classes.npy` - Class labels
- `models/sign_language_model_history.png` - Training history plot

### Step 3: Convert to TensorFlow.js

```bash
python convert_to_tfjs.py --model ./models/sign_language_model.h5 --output ../public/models/sign_language
```

This converts the model for browser use.

**Output:** `public/models/sign_language/`
- `model.json` - Model architecture
- `group1-shard1of1.bin` - Model weights
- `labels.json` - Class labels

## Model Architecture

```
Input: 63 features (21 landmarks × 3 coordinates)
    ↓
Dense(128, relu) + BatchNorm + Dropout(0.3)
    ↓
Dense(64, relu) + BatchNorm + Dropout(0.3)
    ↓
Dense(32, relu) + BatchNorm + Dropout(0.2)
    ↓
Dense(29, softmax) → 29 classes (A-Z + space/delete/nothing)
```

## Testing the Model

```bash
python train_model.py --test-only
```

Expected accuracy: >90% on test set.

## Troubleshooting

### "No hand detected" in many images
- The dataset might have some images without clear hand visibility
- This is normal; the script skips these images

### GPU not detected
- Install CUDA and cuDNN for TensorFlow GPU support
- Or train on CPU (slower but works)

### Out of memory
- Reduce batch size in `train_model.py`
- Use a smaller subset of the dataset
