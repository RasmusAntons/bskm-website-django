import uuid

from django.core.validators import MinValueValidator, MaxValueValidator
from django.utils import timezone
from django.db import models
from solo.models import SingletonModel
from django.contrib.auth.models import AbstractUser
from markdownx.models import MarkdownxField
from markdownx.utils import markdownify


class User(AbstractUser):
    uuid = models.UUIDField(default=uuid.uuid4, primary_key=True, editable=False, unique=True)
    legacy_password = models.CharField(max_length=80, null=True, blank=True)

    def __str__(self):
        return self.username


class Entry(models.Model):
    class EntryClass(models.TextChoices):
        K1 = "k1", "K1"
        K2 = "k2", "K2"
        C1 = "c1", "C1"
        C2 = "c2", "C2"

    class EntryType(models.TextChoices):
        W = 'w', 'Wanderboot/Seekajak'
        A = 'a', 'Abfahrtsboot'
        R = 'r', 'Renn-/Marathonboot'
        S = 's', 'Stand Up'

    class EntryGender(models.TextChoices):
        FEMALE = 'w', 'Damen'
        MALE = 'm', 'Herren'
        MIXED = 'x', 'Mixed'

    uuid = models.UUIDField(default=uuid.uuid4, primary_key=True, editable=False, unique=True)
    event_number = models.IntegerField()
    number = models.IntegerField(null=True, blank=True)
    owner = models.ForeignKey(User, on_delete=models.CASCADE)
    club = models.CharField(max_length=300)
    entry_class = models.CharField(max_length=2, choices=EntryClass, verbose_name='Bootsklasse')
    entry_type = models.CharField(max_length=1, choices=EntryType, verbose_name='Bootstyp')
    entry_gender = models.CharField(max_length=1, choices=EntryGender, verbose_name='Geschlecht')
    first_name = models.CharField(max_length=150, verbose_name='Vorname')
    last_name = models.CharField(max_length=150, verbose_name='Nachname')
    year_of_birth = models.IntegerField(validators=[MinValueValidator(1900), MaxValueValidator(2025)], verbose_name='Geburtsjahr')
    first_name_2 = models.CharField(max_length=150, null=True, blank=True, verbose_name='Vorname 2 (*)')
    last_name_2 = models.CharField(max_length=150, null=True, blank=True, verbose_name='Nachname 2 (*)')
    year_of_birth_2 = models.IntegerField(null=True, blank=True, validators=[MinValueValidator(1900), MaxValueValidator(2025)], verbose_name='Geburtsjahr 2 (*)')
    date_created = models.DateTimeField(default=timezone.now)

    class Meta:
        verbose_name_plural = 'Entries'
        ordering = ('number', 'entry_class', 'date_created')

    def first_names(self):
        if self.first_name_2 is None:
            return self.first_name
        else:
            return f'{self.first_name}, {self.first_name_2}'

    def last_names(self):
        if self.last_name_2 is None:
            return self.last_name
        else:
            return f'{self.last_name}, {self.last_name_2}'

    def years_of_birth(self):
        if self.year_of_birth_2 is None:
            return self.year_of_birth
        else:
            return f'{self.year_of_birth}, {self.year_of_birth_2}'

    def entry_type_str(self):
        entry_class = Entry.EntryClass(self.entry_class).label
        entry_type = Entry.EntryType(self.entry_type).label
        entry_gender = Entry.EntryGender(self.entry_gender).label
        return f'{entry_class} {entry_gender} ({entry_type})'

    def __str__(self):
        return f'{self.first_name} {self.last_name}'


class Post(models.Model):
    uuid = models.UUIDField(default=uuid.uuid4, primary_key=True, editable=False, unique=True)
    author = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    title = models.CharField(max_length=150, blank=True)
    content = MarkdownxField(default='', blank=True)
    date_created = models.DateTimeField(default=timezone.now)

    class Meta:
        ordering = ['-date_created']

    def __str__(self):
        return self.title

    def render_content(self):
        return markdownify(self.content)


class ResultsList(models.Model):
    uuid = models.UUIDField(default=uuid.uuid4, primary_key=True, editable=False, unique=True)
    event_date = models.DateField(default=timezone.now)
    results_list_file = models.FileField(upload_to='results/')

    def __str__(self):
        return self.event_date.strftime('%Y-%m-%d')


class BSKMConfiguration(SingletonModel):
    event_number = models.IntegerField(default=0)
    registration_closed = models.BooleanField(default=False)
    info_page = MarkdownxField(default='', blank=True)

    def __str__(self):
        return 'BSKM Configuration'

    class Meta:
        verbose_name = 'BSKM Configuration'
