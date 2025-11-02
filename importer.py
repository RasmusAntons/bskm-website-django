import os
import re
import psycopg
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
import django
from django.utils import timezone
django.setup()
from bskm.models import User, Post, Entry, BSKMConfiguration

db_host = os.getenv('LEGACY_POSTGRES_HOST')
db_port = os.getenv('LEGACY_POSTGRES_PORT')
db_name = os.getenv('LEGACY_POSTGRES_DB')
db_user = os.getenv('LEGACY_POSTGRES_USER')
db_pass = os.getenv('LEGACY_POSTGRES_PASSWORD')
connection = psycopg.connect(f'host={db_host} port={db_port} dbname={db_name} user={db_user} password={db_pass}')


def import_users():
    User.objects.all().delete()
    with connection.cursor() as cursor:
        cursor.execute("SELECT username, email, password, salt, date_created, aclroleid FROM users")
        for row in cursor.fetchall():
            username, email, password, salt, date_created, aclroleid = row
            User.objects.create_user(
                username=username,
                email=email,
                legacy_password=password + salt,
                is_staff=aclroleid == 'admin',
                is_superuser=aclroleid == 'admin',
                date_joined=timezone.make_aware(date_created, timezone.get_fixed_timezone(0))
            )


def import_entries():
    Entry.objects.all().delete()
    with connection.cursor() as cursor:
        cursor.execute("""SELECT u.username, e.number, e.club, e.entry_class, e.entry_type, e.entry_gender,
                                 e.first_name, e.last_name, e.year, e.first_name2, e.last_name2, e.year2, e.date_created
                          FROM entries e left join users u ON e.owner_id = u.id""")
        for row in cursor.fetchall():
            username, number, club, entry_class, entry_type, entry_gender, first_name, last_name, year, first_name2, last_name2, year2, date_created = row
            author = User.objects.get(username=username)
            Entry.objects.create(
                event_number=BSKMConfiguration.get_solo().event_number,
                owner=author,
                number=number or None,
                club=club,
                entry_class=Entry.EntryClass(entry_class),
                entry_type=Entry.EntryType(entry_type),
                entry_gender=Entry.EntryGender(entry_gender),
                first_name=first_name,
                last_name=last_name,
                year_of_birth=year,
                first_name_2=first_name2,
                last_name_2=last_name2,
                year_of_birth_2=year2,
                date_created=timezone.make_aware(date_created, timezone.get_fixed_timezone(0)),
            )


def import_posts():
    Post.objects.all().delete()
    with connection.cursor() as cursor:
        cursor.execute("""SELECT u.username, p.title, p.content, p.date_created
                          FROM posts p LEFT JOIN users u ON p.owner_id = u.id""")
        for row in cursor.fetchall():
            username, title, content, date_created = row
            content = re.sub(r'(.)\n(?!\n)', r'\1<br>\n', content.strip().replace('\r', ''))
            author = User.objects.get(username=username)
            Post.objects.create(
                author=author,
                title=title,
                content=content,
                date_created=timezone.make_aware(date_created, timezone.get_fixed_timezone(0))
            )


import_users()
import_entries()
import_posts()
