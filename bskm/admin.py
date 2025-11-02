from django.contrib import admin
from solo.admin import SingletonModelAdmin

from bskm.models import User, Post, BSKMConfiguration, ResultsList, Entry

admin.site.register(BSKMConfiguration, SingletonModelAdmin)


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    model = User
    search_fields = ['username', 'email']


@admin.register(Entry)
class EntryAdmin(admin.ModelAdmin):
    model = Entry
    list_filter = ['event_number']
    list_display = ['event_number', 'number', 'first_names', 'last_names', 'entry_type_str']
    list_display_links = ['first_names', 'last_names']
    list_editable = ['number']


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    model = Post
    search_fields = ['title']
    autocomplete_fields = ['author']
    list_display = ['author', 'title', 'date_created']


@admin.register(ResultsList)
class ResultsListAdmin(admin.ModelAdmin):
    model = ResultsList
    list_display = ['event_date']
