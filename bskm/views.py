import csv
import datetime

from django.http import HttpResponse
from django.contrib.auth.decorators import login_required
from django.core.paginator import Paginator
from django.shortcuts import render, redirect
from markdownx.utils import markdownify
from django.contrib import messages

from bskm.models import Post, BSKMConfiguration, ResultsList, Entry
from bskm.forms import EntryForm, EntryDeleteForm


def index(request):
    posts = Post.objects.order_by('-date_created')
    paginator = Paginator(posts, 5)
    page_number = request.GET.get('page')
    page_posts = paginator.get_page(page_number)
    context = {'post_paginator': paginator, 'posts': page_posts}
    return render(request, 'bskm/index.html', context=context)


def info(request):
    info_page = markdownify(BSKMConfiguration.get_solo().info_page)
    context = {'info_page': info_page}
    return render(request, 'bskm/info.html', context=context)


def track(request):
    return render(request, 'bskm/track.html')


def multimedia(request):
    return render(request, 'bskm/multimedia.html')


def results(request):
    result_lists = ResultsList.objects.order_by('event_date')
    context = {'result_lists': result_lists}
    return render(request, 'bskm/results.html', context=context)


@login_required
def entry_index(request):
    entries = Entry.objects.filter(event_number=BSKMConfiguration.get_solo().event_number, owner=request.user).all()
    context = {'entries': entries}
    return render(request, 'bskm/entry_index.html', context=context)


def entry_howto(request):
    return render(request, 'bskm/entry_howto.html')


@login_required
def entry_new(request):
    if BSKMConfiguration.get_solo().registration_closed:
        return render(request, 'bskm/registration_closed.html', context={'page_title': 'Neue Meldung'})
    if request.method == 'POST':
        form = EntryForm(request.POST)
        if form.is_valid():
            form.instance.owner = request.user
            form.instance.event_number = BSKMConfiguration.get_solo().event_number
            form.save()
            return redirect('entry_index')
    else:
        form = EntryForm()
    return render(request, 'bskm/entry_new.html', context={'form': form})


@login_required
def entry_edit(request, entry_id):
    if BSKMConfiguration.get_solo().registration_closed:
        return render(request, 'bskm/registration_closed.html', context={'page_title': 'Meldung Ändern'})
    entry = Entry.objects.get(event_number=BSKMConfiguration.get_solo().event_number, pk=entry_id)
    if entry.owner != request.user:
        return redirect('entry_index')
    if request.method == 'POST':
        form = EntryForm(request.POST, instance=entry)
        if form.is_valid():
            form.save()
            return redirect('entry_index')
    else:
        form = EntryForm(instance=entry)
    return render(request, 'bskm/entry_edit.html', context={'form': form})


@login_required
def entry_delete(request, entry_id):
    if BSKMConfiguration.get_solo().registration_closed:
        return render(request, 'bskm/registration_closed.html', context={'page_title': 'Meldung Löschen'})
    entry = Entry.objects.get(event_number=BSKMConfiguration.get_solo().event_number, pk=entry_id)
    if entry.owner != request.user:
        return redirect('entry_index')
    if request.method == 'POST':
        entry.delete()
        return redirect('entry_index')
    else:
        form = EntryDeleteForm(instance=entry)
    return render(request, 'bskm/entry_delete.html', context={'form': form})


def entry_list(request):
    entries = Entry.objects.filter(event_number=BSKMConfiguration.get_solo().event_number)
    entry_count = entries.count()
    entry_categories = {}
    for entry_class in sorted(Entry.EntryClass):
        entry_categories[entry_class.name] = {
            'label': entry_class.label,
            'trailing_n': 'n' if entry_class.label[1] == '2' else '',
            'entries': entries.filter(entry_class=entry_class).exclude(entry_type=Entry.EntryType.S)
        }
    entry_categories[Entry.EntryType.S.name] = {
        'label': Entry.EntryType.S.label,
        'trailing_n': '',
        'entries': entries.filter(entry_type=Entry.EntryType.S)
    }
    context = {'entry_count': entry_count, 'entry_categories': entry_categories}
    return render(request, 'bskm/entry_list.html', context=context)


def entry_export(request):
    response = HttpResponse(
        content_type='text/csv',
        headers={'Content-Disposition': f'inline; filename="Meldeliste_Stand_{datetime.date.today()}.csv"'}
    )
    writer = csv.writer(response, delimiter=';')
    writer.writerow(['Nr.', 'Nachname(n)', 'Vorname(n)', 'Verein', 'Bootstyp', 'Bootsklasse'])
    for entry in Entry.objects.filter(event_number=BSKMConfiguration.get_solo().event_number):
        writer.writerow([
            entry.number,
            entry.last_names(),
            entry.first_names(),
            entry.club,
            Entry.EntryType(entry.entry_type).label,
            Entry.EntryClass(entry.entry_class).label
        ])
    return response


@login_required
def account_manage(request):
    return render(request, 'account/manage.html')


def contact(request):
    return render(request, 'bskm/contact.html')
