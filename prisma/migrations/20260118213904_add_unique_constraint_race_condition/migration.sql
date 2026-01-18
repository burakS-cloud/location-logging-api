-- Race condition önleme: Aynı kullanıcı + aynı alan + aynı dakika için tek kayıt
-- Bu index, duplicate log oluşturulmasını database seviyesinde engeller

CREATE UNIQUE INDEX "unique_user_area_minute" 
ON "location_logs" ("userId", "areaId", date_trunc('minute', "enteredAt"));
