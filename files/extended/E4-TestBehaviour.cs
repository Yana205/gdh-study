// Code from the 13/12 lesson (Emil): Observer pattern in Unity - the subject MonoBehaviour.
using System;
using System.Collections.Generic;
using RefactoringGuru.DesignPatterns.Observer.Conceptual;
using UnityEngine;

public class TestBehaviour : MonoBehaviour, ISubject
{
    [SerializeField] private int setState;
    [SerializeField] private bool notifyState;
    
    [SerializeField] private ObesrvingItem obsItem;
    
    public int State { get; set; }
    private List<IObserver> _observers = new List<IObserver>();
    private List<IObserver> _allObservers = new List<IObserver>();
    
    private void Awake()
    {
        Debug.Log("TestBehaviour Awake");
    }

    private void Update()
    {
        if (Input.GetKeyDown(KeyCode.Space))
        {
            ObesrvingItem instantiatedObject = Instantiate(obsItem);
            this.Attach(instantiatedObject);
            _allObservers.Add(instantiatedObject);
        }
        
        foreach (ObesrvingItem observer in _allObservers)
        {
            if (observer.transform.position.x < 0f)
            {
                this.Detach(observer);
            }else if (observer.transform.position.x > 0f)
            {
                this.Attach(observer);
            }
        }
    }

    private void OnValidate()
    {
        if (notifyState)
        {
            notifyState = false;
            State = setState;
            Notify();
        }
    }

    // The subscription management methods.
    public void Attach(IObserver observer)
    {
        Debug.Log("TestBehaviour Attach");
        if(_observers.Contains(observer)) { return; }
        
        Debug.Log("TestBehaviour Attach for sure");
        _observers.Add(observer);
    }

    public void Detach(IObserver observer)
    {
        _observers.Remove(observer); 
    }

    // Trigger an update in each subscriber.
    public void Notify()
    {
        foreach (var observer in _observers)
        {
            observer.SubjectUpdated(this);
        }
    }
}
