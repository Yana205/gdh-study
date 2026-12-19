// Code from the 13/12 lesson (Emil): Observer pattern in Unity - an observer MonoBehaviour.
using System;
using RefactoringGuru.DesignPatterns.Observer.Conceptual;
using UnityEngine;

public class ObesrvingItem : MonoBehaviour , IObserver
{
    public void SubjectUpdated(ISubject subject)
    {
        gameObject.SetActive(subject.State > 0);
    }
}
