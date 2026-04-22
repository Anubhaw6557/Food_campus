import os
import django
import sys

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'FoodCampus.settings')
django.setup()

from django.core.files import File
from menu.models import MenuItem

images = {
  1: r'C:\Users\hp\.gemini\antigravity\brain\35cfbacd-2edc-4950-be4f-607fa5cfb78f\classic_veg_burger_1772104354469.png',
  2: r'C:\Users\hp\.gemini\antigravity\brain\35cfbacd-2edc-4950-be4f-607fa5cfb78f\cheese_burger_1772104411671.png',
  3: r'C:\Users\hp\.gemini\antigravity\brain\35cfbacd-2edc-4950-be4f-607fa5cfb78f\spicy_chicken_burger_1772104376723.png',
  4: r'C:\Users\hp\.gemini\antigravity\brain\35cfbacd-2edc-4950-be4f-607fa5cfb78f\double_patty_burger_1772104433319.png',
  5: r'C:\Users\hp\.gemini\antigravity\brain\35cfbacd-2edc-4950-be4f-607fa5cfb78f\french_fries_1772104453283.png',
  6: r'C:\Users\hp\.gemini\antigravity\brain\35cfbacd-2edc-4950-be4f-607fa5cfb78f\onion_rings_1772104493473.png',
  7: r'C:\Users\hp\.gemini\antigravity\brain\35cfbacd-2edc-4950-be4f-607fa5cfb78f\coke_300ml_1772104521641.png',
  8: r'C:\Users\hp\.gemini\antigravity\brain\35cfbacd-2edc-4950-be4f-607fa5cfb78f\pepsi_300ml_1772104562008.png'
}

for item_id, path in images.items():
  try:
      item = MenuItem.objects.get(id=item_id)
      with open(path, 'rb') as f:
          item.image.save(os.path.basename(path), File(f), save=False)
      item.image_url = ''
      item.save()
      print(f'Updated {item_id}: {item.name}')
  except Exception as e:
      print(f"Failed to update {item_id}: {e}")

print('Successfully linked images to Top 8 items!')
