from django.contrib.auth.backends import ModelBackend
from bskm.models import User
import hashlib


class LegacyPasswordMigration(ModelBackend):
    def authenticate(self, request, username=None, password=None, **kwargs):
        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return None
        if user.legacy_password is not None:
            password_hash = user.legacy_password[:40]
            password_salt = user.legacy_password[40:]
            user_hash = hashlib.sha1((password + password_salt).encode('utf-8')).hexdigest()
            if password_hash == user_hash:
                user.set_password(password)
                user.legacy_password = None
                user.save()
                return user
        return None
