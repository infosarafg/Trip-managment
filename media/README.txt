ضع هنا فيديو البحر الحقيقي بالاسم: sea.mp4  (ويمكن إضافة sea.webm أيضاً)
- الأفضل: مقطع بحر/أمواج 10-20 ثانية، أفقي، بدون صوت، 1280x720
- مصادر مجانية: pexels.com/videos أو pixabay.com/videos (ابحث: ocean waves)
- ضغط المقطع (يحتاج ffmpeg):
  ffmpeg -i input.mp4 -an -vf scale=1280:-2 -c:v libx264 -crf 28 -preset slow -movflags +faststart sea.mp4
